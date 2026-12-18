var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { Column, CreateDateColumn, Entity, Index, PrimaryGeneratedColumn } from 'typeorm';
import { decimalTransformer } from './column-transformers.js';
export var UserRole;
(function (UserRole) {
    UserRole["Customer"] = "customer";
    UserRole["Moderator"] = "moderator";
    UserRole["BrandAdmin"] = "brand_admin";
    UserRole["BrandAnalyst"] = "brand_analyst";
    UserRole["Admin"] = "admin";
})(UserRole || (UserRole = {}));
let User = class User {
    id;
    name;
    email;
    passwordHash;
    role;
    trustScore;
    brandId;
    deletedAt;
    createdAt;
};
__decorate([
    PrimaryGeneratedColumn(),
    __metadata("design:type", Number)
], User.prototype, "id", void 0);
__decorate([
    Column({ length: 80 }),
    __metadata("design:type", String)
], User.prototype, "name", void 0);
__decorate([
    Index({ unique: true }),
    Column({ length: 120 }),
    __metadata("design:type", String)
], User.prototype, "email", void 0);
__decorate([
    Column({ length: 100, select: false }),
    __metadata("design:type", String)
], User.prototype, "passwordHash", void 0);
__decorate([
    Column({ type: 'simple-enum', enum: UserRole, default: UserRole.Customer }),
    __metadata("design:type", String)
], User.prototype, "role", void 0);
__decorate([
    Column({ type: 'decimal', precision: 4, scale: 2, default: 1.0, transformer: decimalTransformer }),
    __metadata("design:type", Number)
], User.prototype, "trustScore", void 0);
__decorate([
    Column({ type: 'int', nullable: true }),
    __metadata("design:type", Object)
], User.prototype, "brandId", void 0);
__decorate([
    Column({ type: 'datetime', nullable: true }),
    __metadata("design:type", Object)
], User.prototype, "deletedAt", void 0);
__decorate([
    CreateDateColumn(),
    __metadata("design:type", Date)
], User.prototype, "createdAt", void 0);
User = __decorate([
    Entity('users')
], User);
export { User };
//# sourceMappingURL=user.entity.js.map