var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var MailService_1;
import { Injectable, Logger } from '@nestjs/common';
import nodemailer from 'nodemailer';
let MailService = MailService_1 = class MailService {
    logger = new Logger(MailService_1.name);
    transporter = process.env.SMTP_HOST
        ? nodemailer.createTransport({
            host: process.env.SMTP_HOST,
            port: Number(process.env.SMTP_PORT ?? 587),
            secure: process.env.SMTP_SECURE === 'true',
            auth: process.env.SMTP_USER ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASSWORD } : undefined,
        })
        : null;
    get enabled() {
        return this.transporter !== null;
    }
    async send(to, subject, text) {
        if (!this.transporter)
            return false;
        try {
            await this.transporter.sendMail({ from: process.env.MAIL_FROM ?? 'BrandTruth <alerts@brandtruth.test>', to, subject, text });
            return true;
        }
        catch (error) {
            this.logger.warn(`Email to ${to} failed: ${error.message}`);
            return false;
        }
    }
};
MailService = MailService_1 = __decorate([
    Injectable()
], MailService);
export { MailService };
//# sourceMappingURL=mail.service.js.map