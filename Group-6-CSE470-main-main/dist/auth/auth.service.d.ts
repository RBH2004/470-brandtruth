import type { Repository } from 'typeorm';
import { User, UserRole } from '../entities/user.entity.js';
import type { LoginDto, RegisterDto } from './dto/auth.dto.js';
import type { SessionUser } from './session-user.js';
export declare class AuthService {
    private readonly users;
    constructor(users: Repository<User>);
    register(dto: RegisterDto): Promise<SessionUser>;
    login(dto: LoginDto): Promise<SessionUser>;
    getProfile(userId: number): Promise<{
        id: number;
        name: string;
        email: string;
        role: UserRole;
        trustScore: number;
        brandId: number | null;
    }>;
    private toSessionUser;
}
