var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectDataSource, InjectRepository } from '@nestjs/typeorm';
import { createHash } from 'node:crypto';
import { DataSource, In, Repository } from 'typeorm';
import { PlanService } from '../brand-access/plan.service.js';
import { parseCsv } from '../common/csv.js';
import { computeGatewayScores, isSha256Hex } from '../common/gateway-score.js';
import { businessRules } from '../common/rules.config.js';
import { Product, ProductVariant } from '../entities/catalog.entities.js';
import { OrderRecord, OrderUpload } from '../entities/intelligence.entities.js';
const REQUIRED = ['customer_id', 'sku', 'date', 'amount'];
export function storageHash(customerId) {
    const pepper = process.env.HASH_PEPPER ?? 'brandtruth-demo-pepper';
    return createHash('sha256').update(`${pepper}:${customerId.trim().toLowerCase()}`).digest('hex');
}
let GatewayService = class GatewayService {
    dataSource;
    uploads;
    records;
    variants;
    products;
    plans;
    constructor(dataSource, uploads, records, variants, products, plans) {
        this.dataSource = dataSource;
        this.uploads = uploads;
        this.records = records;
        this.variants = variants;
        this.products = products;
        this.plans = plans;
    }
    async upload(ctx, dto, now = new Date()) {
        const parsed = parseCsv(dto.csv);
        await this.plans.assertUploadAllowed(ctx.brandId, Buffer.byteLength(dto.csv, 'utf8'), parsed.rows.length);
        const missing = REQUIRED.filter((c) => !parsed.headers.includes(c));
        if (missing.length)
            throw new BadRequestException(`The CSV is missing column(s): ${missing.join(', ')}. Expected: customer_id, sku, date, amount[, quantity].`);
        if (parsed.rows.length === 0)
            throw new BadRequestException('The CSV has no data rows.');
        const variants = await this.variants.find({ where: { product: { brandId: ctx.brandId } } });
        const productBySku = new Map(variants.filter((v) => v.sku).map((v) => [v.sku.toUpperCase(), v.productId]));
        const report = [];
        const good = [];
        for (const { line, values } of parsed.rows) {
            const customer = values.customer_id ?? '';
            const productId = productBySku.get((values.sku ?? '').trim().toUpperCase());
            const date = new Date(`${(values.date ?? '').trim()}T00:00:00Z`);
            const amount = Number((values.amount ?? '').replace(/[,৳\s]/g, ''));
            const quantity = values.quantity ? Number(values.quantity) : 1;
            const reason = !customer
                ? 'Missing customer_id'
                : !isSha256Hex(customer)
                    ? 'customer_id must be a SHA-256 hash (64 hex characters), never a raw id, email or phone'
                    : !values.sku
                        ? 'Missing SKU'
                        : productId === undefined
                            ? `Unknown SKU "${values.sku}" (not in your catalog)`
                            : !/^\d{4}-\d{2}-\d{2}$/.test((values.date ?? '').trim()) || Number.isNaN(date.getTime())
                                ? `Date "${values.date}" must be YYYY-MM-DD`
                                : date.getTime() > now.getTime()
                                    ? 'Date is in the future'
                                    : !Number.isFinite(amount) || amount <= 0
                                        ? 'Amount must be a positive number'
                                        : !Number.isInteger(quantity) || quantity < 1
                                            ? 'Quantity must be a whole number of at least 1'
                                            : null;
            if (reason)
                report.push({ line, reason });
            else
                good.push({ brandId: ctx.brandId, customerHash: storageHash(customer), productId: productId, orderDate: date, amount, quantity });
        }
        const upload = await this.dataSource.transaction(async (manager) => {
            const saved = await manager.save(manager.create(OrderUpload, { brandId: ctx.brandId, uploadedById: ctx.userId, fileName: dto.fileName, acceptedRows: good.length, rejectedRows: report.length, report }));
            for (let i = 0; i < good.length; i += 300) {
                await manager.insert(OrderRecord, good.slice(i, i + 300).map((r) => ({ ...r, uploadId: saved.id })));
            }
            return saved;
        });
        return { success: true, upload: this.toUploadView(upload), rejected: report };
    }
    async uploadsList(ctx) {
        const rows = await this.uploads.find({ where: { brandId: ctx.brandId }, order: { createdAt: 'DESC' } });
        return rows.map((u) => this.toUploadView(u));
    }
    async deleteUpload(ctx, id) {
        const result = await this.uploads.delete({ id, brandId: ctx.brandId });
        if (!result.affected)
            throw new NotFoundException('Upload not found.');
        return { success: true };
    }
    async scores(ctx, uploadId) {
        const rows = await this.records.find({ where: { brandId: ctx.brandId, ...(uploadId ? { uploadId } : {}) }, order: { id: 'ASC' } });
        const ranked = computeGatewayScores(rows.map((r) => ({ customer: r.customerHash, productId: r.productId, date: r.orderDate, amount: r.amount })));
        const ids = [...new Set(ranked.flatMap((r) => [r.productId, ...r.paths.map((p) => p.toProductId)]))];
        const names = new Map((await this.products.findBy({ id: In(ids.length ? ids : [0]) })).map((p) => [p.id, p.name]));
        const dates = rows.map((r) => r.orderDate.getTime());
        return {
            summary: {
                orders: rows.length,
                customers: new Set(rows.map((r) => r.customerHash)).size,
                from: dates.length ? new Date(Math.min(...dates)).toISOString().slice(0, 10) : null,
                to: dates.length ? new Date(Math.max(...dates)).toISOString().slice(0, 10) : null,
                repeatWindowDays: businessRules.gatewayRepeatWindowDays,
            },
            top: ranked.slice(0, businessRules.gatewayTopN).map((r, index) => ({
                rank: index + 1,
                ...r,
                productName: names.get(r.productId) ?? `#${r.productId}`,
                paths: r.paths.map((p) => ({ ...p, toProductName: names.get(p.toProductId) ?? `#${p.toProductId}` })),
            })),
        };
    }
    async sampleCsv(ctx) {
        const skus = (await this.variants.find({ where: { product: { brandId: ctx.brandId } }, order: { id: 'ASC' }, take: 4 })).map((v) => v.sku).filter(Boolean);
        const hash = (s) => createHash('sha256').update(s).digest('hex');
        const lines = ['customer_id,sku,date,amount,quantity'];
        const base = Date.UTC(2026, 8, 1);
        for (let c = 1; c <= 6; c += 1) {
            const id = hash(`customer-${c}@example.com`);
            lines.push(`${id},${skus[0] ?? 'SKU-1'},${new Date(base + c * 86_400_000).toISOString().slice(0, 10)},${15000 + c * 100},1`);
            if (c % 2 === 0)
                lines.push(`${id},${skus[1] ?? skus[0] ?? 'SKU-2'},${new Date(base + (c + 20) * 86_400_000).toISOString().slice(0, 10)},${25000 + c * 100},1`);
        }
        lines.push(`nabila@example.com,${skus[0] ?? 'SKU-1'},2026-09-05,15000,1`);
        return lines.join('\n');
    }
    toUploadView(u) {
        return { id: u.id, fileName: u.fileName, acceptedRows: u.acceptedRows, rejectedRows: u.rejectedRows, createdAt: u.createdAt };
    }
};
GatewayService = __decorate([
    Injectable(),
    __param(0, InjectDataSource()),
    __param(1, InjectRepository(OrderUpload)),
    __param(2, InjectRepository(OrderRecord)),
    __param(3, InjectRepository(ProductVariant)),
    __param(4, InjectRepository(Product)),
    __metadata("design:paramtypes", [DataSource,
        Repository,
        Repository,
        Repository,
        Repository,
        PlanService])
], GatewayService);
export { GatewayService };
//# sourceMappingURL=gateway.service.js.map