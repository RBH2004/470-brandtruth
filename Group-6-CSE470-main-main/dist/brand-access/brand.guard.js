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
import { ForbiddenException, Injectable, UnauthorizedException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { InjectRepository } from '@nestjs/typeorm';
import { Brand } from '../entities/catalog.entities.js';
import { User, UserRole } from '../entities/user.entity.js';
import { BRAND_ADMIN_KEY } from './brand-context.js';
let BrandGuard = class BrandGuard {
    reflector;
    users;
    brands;
    constructor(reflector, users, brands) {
        this.reflector = reflector;
        this.users = users;
        this.brands = brands;
    }
    async canActivate(context) {
        const request = context.switchToHttp().getRequest();
        const sessionUser = request.session?.user;
        if (!sessionUser)
            throw new UnauthorizedException('Please log in first.');
        const user = await this.users.findOneBy({ id: sessionUser.id });
        if (!user || (user.role !== UserRole.BrandAdmin && user.role !== UserRole.BrandAnalyst) || !user.brandId) {
            throw new ForbiddenException('Brand tools are for members of a verified brand. Apply for a brand account first.');
        }
        const brand = await this.brands.findOneBy({ id: user.brandId });
        if (!brand?.verified)
            throw new ForbiddenException('Your brand has not been approved yet.');
        const adminOnly = this.reflector.getAllAndOverride(BRAND_ADMIN_KEY, [context.getHandler(), context.getClass()]);
        if (adminOnly && user.role !== UserRole.BrandAdmin) {
            throw new ForbiddenException('Brand Analysts have read-only access. Ask your Brand Admin to make this change.');
        }
        request.brandContext = {
            userId: user.id,
            userName: user.name,
            brandId: brand.id,
            brandName: brand.name,
            role: user.role === UserRole.BrandAdmin ? 'brand_admin' : 'brand_analyst',
            isAdmin: user.role === UserRole.BrandAdmin,
        };
        return true;
    }
};
BrandGuard = __decorate([
    Injectable(),
    __param(1, InjectRepository(User)),
    __param(2, InjectRepository(Brand)),
    __metadata("design:paramtypes", [Reflector, Function, Function])
], BrandGuard);
export { BrandGuard };
//# sourceMappingURL=brand.guard.js.map