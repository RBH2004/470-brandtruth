var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
import { BadRequestException, Injectable } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { mkdir, unlink, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { businessRules } from '../common/rules.config.js';
const EXTENSION_BY_TYPE = {
    'image/jpeg': '.jpg',
    'image/png': '.png',
    'image/webp': '.webp',
    'application/pdf': '.pdf',
};
export function detectFileType(buffer) {
    if (buffer.length >= 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff)
        return 'image/jpeg';
    if (buffer.length >= 8 && buffer.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])))
        return 'image/png';
    if (buffer.length >= 12 && buffer.toString('ascii', 0, 4) === 'RIFF' && buffer.toString('ascii', 8, 12) === 'WEBP')
        return 'image/webp';
    if (buffer.length >= 5 && buffer.toString('ascii', 0, 5) === '%PDF-')
        return 'application/pdf';
    return null;
}
let EvidenceStorageService = class EvidenceStorageService {
    directory = resolve(process.env.EVIDENCE_DIR ?? join('uploads', 'evidence'));
    validate(files) {
        if (files.length === 0) {
            throw new BadRequestException('Attach at least one photo or receipt as evidence.');
        }
        if (files.length > businessRules.maxEvidenceFiles) {
            throw new BadRequestException(`At most ${businessRules.maxEvidenceFiles} evidence files are allowed.`);
        }
        const allowed = businessRules.allowedEvidenceMimeTypes;
        for (const file of files) {
            if (file.size > businessRules.maxEvidenceBytes) {
                throw new BadRequestException(`"${file.originalname}" is larger than ${businessRules.maxEvidenceBytes / 1024 / 1024} MB.`);
            }
            const realType = detectFileType(file.buffer);
            if (!realType || !allowed.includes(realType) || realType !== file.mimetype) {
                throw new BadRequestException(`"${file.originalname}" must be a JPEG, PNG, WEBP image or a PDF receipt.`);
            }
        }
    }
    async save(file) {
        await mkdir(this.directory, { recursive: true });
        const storedName = `${randomUUID()}${EXTENSION_BY_TYPE[file.mimetype] ?? ''}`;
        await writeFile(join(this.directory, storedName), file.buffer);
        return storedName;
    }
    async remove(storedName) {
        await unlink(this.pathOf(storedName)).catch(() => undefined);
    }
    pathOf(storedName) {
        return join(this.directory, storedName);
    }
};
EvidenceStorageService = __decorate([
    Injectable()
], EvidenceStorageService);
export { EvidenceStorageService };
//# sourceMappingURL=evidence-storage.service.js.map