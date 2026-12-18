import { CanActivate, ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import type { Repository } from 'typeorm';
import { Brand } from '../entities/catalog.entities.js';
import { User } from '../entities/user.entity.js';
export declare class BrandGuard implements CanActivate {
    private readonly reflector;
    private readonly users;
    private readonly brands;
    constructor(reflector: Reflector, users: Repository<User>, brands: Repository<Brand>);
    canActivate(context: ExecutionContext): Promise<boolean>;
}
