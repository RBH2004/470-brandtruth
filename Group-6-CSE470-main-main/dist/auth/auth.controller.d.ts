import type { Request } from 'express';
import { AuthService } from './auth.service.js';
import { LoginDto, RegisterDto } from './dto/auth.dto.js';
import type { SessionUser } from './session-user.js';
export declare class AuthController {
    private readonly authService;
    constructor(authService: AuthService);
    register(dto: RegisterDto, req: Request): Promise<{
        success: boolean;
        message: string;
        user: SessionUser;
    }>;
    login(dto: LoginDto, req: Request): Promise<{
        success: boolean;
        message: string;
        user: SessionUser;
    }>;
    logout(req: Request): Promise<{
        success: boolean;
        message: string;
    }>;
    me(user: SessionUser, req: Request): Promise<{
        id: number;
        name: string;
        email: string;
        role: import("../entities/user.entity.js").UserRole;
        trustScore: number;
        brandId: number | null;
    }>;
}
