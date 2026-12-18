export declare enum UserRole {
    Customer = "customer",
    Moderator = "moderator",
    BrandAdmin = "brand_admin",
    BrandAnalyst = "brand_analyst",
    Admin = "admin"
}
export declare class User {
    id: number;
    name: string;
    email: string;
    passwordHash: string;
    role: UserRole;
    trustScore: number;
    brandId: number | null;
    deletedAt: Date | null;
    createdAt: Date;
}
