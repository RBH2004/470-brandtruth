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
import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Notification } from '../entities/engagement.entities.js';
import { User } from '../entities/user.entity.js';
import { MailService } from './mail.service.js';
let NotificationService = class NotificationService {
    notifications;
    users;
    mail;
    constructor(notifications, users, mail) {
        this.notifications = notifications;
        this.users = users;
        this.mail = mail;
    }
    async notify(userId, kind, title, body, manager) {
        const repo = manager ? manager.getRepository(Notification) : this.notifications;
        const saved = await repo.save(repo.create({ userId, kind, title, body }));
        if (this.mail.enabled) {
            const user = await this.users.findOneBy({ id: userId });
            if (user && (await this.mail.send(user.email, `BrandTruth: ${title}`, body))) {
                saved.emailed = true;
                await repo.save(saved);
            }
        }
        return saved;
    }
    async list(userId) {
        const items = await this.notifications.find({ where: { userId }, order: { createdAt: 'DESC' }, take: 50 });
        return { unread: items.filter((n) => !n.read).length, items };
    }
    async markRead(userId, id) {
        const notification = await this.notifications.findOneBy({ id, userId });
        if (!notification)
            throw new NotFoundException('Notification not found.');
        notification.read = true;
        await this.notifications.save(notification);
        return { success: true };
    }
    async markAllRead(userId) {
        await this.notifications.update({ userId, read: false }, { read: true });
        return { success: true };
    }
};
NotificationService = __decorate([
    Injectable(),
    __param(0, InjectRepository(Notification)),
    __param(1, InjectRepository(User)),
    __metadata("design:paramtypes", [Function, Function, MailService])
], NotificationService);
export { NotificationService };
//# sourceMappingURL=notification.service.js.map