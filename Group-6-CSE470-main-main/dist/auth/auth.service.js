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
import { ConflictException, Injectable, NotFoundException, UnauthorizedException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import bcrypt from 'bcryptjs';
import { businessRules } from '../common/rules.config.js';
import { User, UserRole } from '../entities/user.entity.js';
const BCRYPT_ROUNDS = 10;
let AuthService = class AuthService {
    users;
    constructor(users) {
        this.users = users;
    }
    async register(dto) {
        const email = dto.email.trim().toLowerCase();
        if (await this.users.existsBy({ email })) {
            throw new ConflictException('An account with this email already exists.');
        }
        const user = await this.users.save(this.users.create({
            name: dto.name.trim(),
            email,
            passwordHash: await bcrypt.hash(dto.password, BCRYPT_ROUNDS),
            role: UserRole.Customer,
            trustScore: businessRules.baselineTrust,
        }));
        return this.toSessionUser(user);
    }
    async login(dto) {
        const user = await this.users
            .createQueryBuilder('user')
            .addSelect('user.passwordHash')
            .where('user.email = :email', { email: dto.email.trim().toLowerCase() })
            .getOne();
        if (!user || !(await bcrypt.compare(dto.password, user.passwordHash))) {
            throw new UnauthorizedException('Email or password is incorrect.');
        }
        return this.toSessionUser(user);
    }
    async getProfile(userId) {
        const user = await this.users.findOneBy({ id: userId });
        if (!user)
            throw new NotFoundException('User not found.');
        return {
            id: user.id,
            name: user.name,
            email: user.email,
            role: user.role,
            trustScore: user.trustScore,
            brandId: user.brandId,
        };
    }
    toSessionUser(user) {
        return { id: user.id, name: user.name, email: user.email, role: user.role };
    }
};
AuthService = __decorate([
    Injectable(),
    __param(0, InjectRepository(User)),
    __metadata("design:paramtypes", [Function])
], AuthService);
export { AuthService };
//# sourceMappingURL=auth.service.js.map