import type { UserRole } from '../entities/user.entity.js';
export interface SessionUser {
    id: number;
    name: string;
    email: string;
    role: UserRole;
}
declare module 'express-session' {
    interface SessionData {
        user?: SessionUser;
        flash?: {
            type: string;
            message: string;
        };
    }
}
