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
import { BadRequestException, ConflictException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ratingSummary } from '../common/engagement-rules.js';
import { sentimentCounts } from '../common/sentiment-rules.js';
import { Product } from '../entities/catalog.entities.js';
import { User } from '../entities/user.entity.js';
import { ReportStatus, Review, ReviewReport } from '../entities/engagement.entities.js';
import { SentimentClient } from './sentiment.client.js';
let ReviewService = class ReviewService {
    reviews;
    reports;
    products;
    users;
    sentiment;
    constructor(reviews, reports, products, users, sentiment) {
        this.reviews = reviews;
        this.reports = reports;
        this.products = products;
        this.users = users;
        this.sentiment = sentiment;
    }
    async forProduct(productId, viewerId) {
        if (!(await this.products.existsBy({ id: productId })))
            throw new NotFoundException('Product not found.');
        const rows = await this.reviews.find({ where: { productId, hidden: false }, relations: { user: true }, order: { updatedAt: 'DESC' } });
        const views = rows.map((review) => ({
            id: review.id,
            user: review.user.name,
            rating: review.rating,
            valueRating: review.valueRating,
            comment: review.comment,
            sentiment: review.sentiment,
            sentimentSource: review.sentimentSource,
            createdAt: review.createdAt,
            edited: review.updatedAt.getTime() - review.createdAt.getTime() > 1000,
            mine: review.userId === viewerId,
        }));
        return {
            summary: { ...ratingSummary(rows.map((r) => r.rating)), sentiment: sentimentCounts(rows.map((r) => r.sentiment)) },
            myReview: views.find((v) => v.mine) ?? null,
            reviews: views,
        };
    }
    async upsert(user, productId, dto) {
        if (!(await this.products.existsBy({ id: productId })))
            throw new NotFoundException('Product not found.');
        const existing = await this.reviews.findOneBy({ userId: user.id, productId });
        const review = existing ?? this.reviews.create({ userId: user.id, productId });
        review.rating = dto.rating;
        review.valueRating = dto.valueRating ?? null;
        review.comment = dto.comment.trim();
        const [label] = await this.sentiment.classify([review.comment]);
        review.sentiment = label.label;
        review.sentimentConfidence = label.confidence;
        review.sentimentSource = label.source;
        await this.reviews.save(review);
        return {
            success: true,
            edited: Boolean(existing),
            review: { id: review.id, rating: review.rating, comment: review.comment, sentiment: review.sentiment, sentimentSource: review.sentimentSource },
        };
    }
    async remove(user, productId) {
        const result = await this.reviews.delete({ userId: user.id, productId });
        if (!result.affected)
            throw new NotFoundException('You have no review for this product.');
        return { success: true };
    }
    async report(user, reviewId, dto) {
        const review = await this.reviews.findOneBy({ id: reviewId });
        if (!review || review.hidden)
            throw new NotFoundException('Review not found.');
        if (review.userId === user.id)
            throw new BadRequestException('You cannot report your own review.');
        if (await this.reports.existsBy({ reviewId, reporterId: user.id }))
            throw new ConflictException('You already reported this review.');
        await this.reports.save(this.reports.create({ reviewId, reporterId: user.id, reason: dto.reason.trim() }));
        return { success: true, message: 'Thanks. A moderator will look at this review.' };
    }
    async brandInsightsForUser(userId) {
        const user = await this.users.findOneBy({ id: userId });
        return this.brandInsights(user?.brandId ?? null);
    }
    async brandInsights(brandId) {
        if (!brandId)
            throw new ForbiddenException('This brand account is not linked to a brand yet.');
        const rows = await this.reviews.find({ where: { hidden: false, product: { brandId } }, relations: { product: true } });
        const byProduct = new Map();
        for (const review of rows) {
            const entry = byProduct.get(review.productId) ?? { productId: review.productId, productName: review.product.name, ratings: [], labels: [] };
            entry.ratings.push(review.rating);
            entry.labels.push(review.sentiment);
            byProduct.set(review.productId, entry);
        }
        const products = [...byProduct.values()].map((p) => ({
            productId: p.productId,
            productName: p.productName,
            reviews: p.ratings.length,
            averageRating: ratingSummary(p.ratings).average,
            sentiment: sentimentCounts(p.labels),
        }));
        return { totals: sentimentCounts(rows.map((r) => r.sentiment)), products: products.sort((a, b) => b.sentiment.negative - a.sentiment.negative) };
    }
    async openReports() {
        const rows = await this.reports.find({
            where: { status: ReportStatus.Open },
            relations: { review: { user: true, product: true }, reporter: true },
            order: { createdAt: 'ASC' },
        });
        return rows.map((report) => ({
            id: report.id,
            reason: report.reason,
            reportedBy: report.reporter.name,
            createdAt: report.createdAt,
            review: {
                id: report.review.id,
                productName: report.review.product.name,
                author: report.review.user.name,
                rating: report.review.rating,
                comment: report.review.comment,
            },
        }));
    }
    async resolveReport(moderator, reportId, dto) {
        const report = await this.reports.findOneBy({ id: reportId });
        if (!report)
            throw new NotFoundException('Report not found.');
        if (report.status !== ReportStatus.Open)
            throw new BadRequestException('This report is already resolved.');
        const status = dto.decision === 'remove' ? ReportStatus.Removed : ReportStatus.Kept;
        if (dto.decision === 'remove') {
            await this.reviews.update({ id: report.reviewId }, { hidden: true });
            await this.reports.update({ reviewId: report.reviewId, status: ReportStatus.Open }, { status, resolvedById: moderator.id, resolvedAt: new Date() });
        }
        else {
            await this.reports.update({ id: report.id }, { status, resolvedById: moderator.id, resolvedAt: new Date() });
        }
        return { success: true, status };
    }
};
ReviewService = __decorate([
    Injectable(),
    __param(0, InjectRepository(Review)),
    __param(1, InjectRepository(ReviewReport)),
    __param(2, InjectRepository(Product)),
    __param(3, InjectRepository(User)),
    __metadata("design:paramtypes", [Repository,
        Repository,
        Repository,
        Repository,
        SentimentClient])
], ReviewService);
export { ReviewService };
//# sourceMappingURL=review.service.js.map