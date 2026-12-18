var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { Column, CreateDateColumn, Entity, Index, JoinColumn, ManyToOne, OneToMany, PrimaryGeneratedColumn, Unique, } from 'typeorm';
import { decimalTransformer, moneyColumn } from './column-transformers.js';
let Brand = class Brand {
    id;
    name;
    verified;
    officialDomain;
    verifiedAt;
    products;
};
__decorate([
    PrimaryGeneratedColumn(),
    __metadata("design:type", Number)
], Brand.prototype, "id", void 0);
__decorate([
    Index({ unique: true }),
    Column({ length: 80 }),
    __metadata("design:type", String)
], Brand.prototype, "name", void 0);
__decorate([
    Column({ default: false }),
    __metadata("design:type", Boolean)
], Brand.prototype, "verified", void 0);
__decorate([
    Column({ type: 'varchar', length: 120, nullable: true }),
    __metadata("design:type", Object)
], Brand.prototype, "officialDomain", void 0);
__decorate([
    Column({ type: 'datetime', nullable: true }),
    __metadata("design:type", Object)
], Brand.prototype, "verifiedAt", void 0);
__decorate([
    OneToMany(() => Product, (product) => product.brand),
    __metadata("design:type", Object)
], Brand.prototype, "products", void 0);
Brand = __decorate([
    Entity('brands')
], Brand);
export { Brand };
let Category = class Category {
    id;
    name;
    active;
    products;
};
__decorate([
    PrimaryGeneratedColumn(),
    __metadata("design:type", Number)
], Category.prototype, "id", void 0);
__decorate([
    Index({ unique: true }),
    Column({ length: 80 }),
    __metadata("design:type", String)
], Category.prototype, "name", void 0);
__decorate([
    Column({ default: true }),
    __metadata("design:type", Boolean)
], Category.prototype, "active", void 0);
__decorate([
    OneToMany(() => Product, (product) => product.category),
    __metadata("design:type", Object)
], Category.prototype, "products", void 0);
Category = __decorate([
    Entity('categories')
], Category);
export { Category };
let Unit = class Unit {
    id;
    code;
    name;
    dimension;
    toBase;
    active;
};
__decorate([
    PrimaryGeneratedColumn(),
    __metadata("design:type", Number)
], Unit.prototype, "id", void 0);
__decorate([
    Index({ unique: true }),
    Column({ length: 10 }),
    __metadata("design:type", String)
], Unit.prototype, "code", void 0);
__decorate([
    Column({ length: 30 }),
    __metadata("design:type", String)
], Unit.prototype, "name", void 0);
__decorate([
    Column({ type: 'simple-enum', enum: ['mass', 'volume', 'count'] }),
    __metadata("design:type", String)
], Unit.prototype, "dimension", void 0);
__decorate([
    Column({ type: 'decimal', precision: 10, scale: 3, transformer: decimalTransformer }),
    __metadata("design:type", Number)
], Unit.prototype, "toBase", void 0);
__decorate([
    Column({ default: true }),
    __metadata("design:type", Boolean)
], Unit.prototype, "active", void 0);
Unit = __decorate([
    Entity('units')
], Unit);
export { Unit };
let Product = class Product {
    id;
    slug;
    name;
    description;
    brandId;
    brand;
    categoryId;
    category;
    variants;
    createdAt;
};
__decorate([
    PrimaryGeneratedColumn(),
    __metadata("design:type", Number)
], Product.prototype, "id", void 0);
__decorate([
    Index({ unique: true }),
    Column({ length: 140 }),
    __metadata("design:type", String)
], Product.prototype, "slug", void 0);
__decorate([
    Column({ length: 140 }),
    __metadata("design:type", String)
], Product.prototype, "name", void 0);
__decorate([
    Column({ type: 'text', nullable: true }),
    __metadata("design:type", Object)
], Product.prototype, "description", void 0);
__decorate([
    Column(),
    __metadata("design:type", Number)
], Product.prototype, "brandId", void 0);
__decorate([
    ManyToOne(() => Brand, (brand) => brand.products, { nullable: false }),
    JoinColumn({ name: 'brandId' }),
    __metadata("design:type", Object)
], Product.prototype, "brand", void 0);
__decorate([
    Column(),
    __metadata("design:type", Number)
], Product.prototype, "categoryId", void 0);
__decorate([
    ManyToOne(() => Category, (category) => category.products, { nullable: false }),
    JoinColumn({ name: 'categoryId' }),
    __metadata("design:type", Object)
], Product.prototype, "category", void 0);
__decorate([
    OneToMany(() => ProductVariant, (variant) => variant.product),
    __metadata("design:type", Object)
], Product.prototype, "variants", void 0);
__decorate([
    CreateDateColumn(),
    __metadata("design:type", Date)
], Product.prototype, "createdAt", void 0);
Product = __decorate([
    Entity('products')
], Product);
export { Product };
let ProductVariant = class ProductVariant {
    id;
    productId;
    product;
    label;
    quantity;
    unitId;
    unit;
    sku;
    gtin;
    msrp;
    listings;
};
__decorate([
    PrimaryGeneratedColumn(),
    __metadata("design:type", Number)
], ProductVariant.prototype, "id", void 0);
__decorate([
    Column(),
    __metadata("design:type", Number)
], ProductVariant.prototype, "productId", void 0);
__decorate([
    ManyToOne(() => Product, (product) => product.variants, { nullable: false, onDelete: 'CASCADE' }),
    JoinColumn({ name: 'productId' }),
    __metadata("design:type", Object)
], ProductVariant.prototype, "product", void 0);
__decorate([
    Column({ length: 60 }),
    __metadata("design:type", String)
], ProductVariant.prototype, "label", void 0);
__decorate([
    Column({ type: 'decimal', precision: 10, scale: 3, transformer: decimalTransformer }),
    __metadata("design:type", Number)
], ProductVariant.prototype, "quantity", void 0);
__decorate([
    Column(),
    __metadata("design:type", Number)
], ProductVariant.prototype, "unitId", void 0);
__decorate([
    ManyToOne(() => Unit, { nullable: false }),
    JoinColumn({ name: 'unitId' }),
    __metadata("design:type", Object)
], ProductVariant.prototype, "unit", void 0);
__decorate([
    Index({ unique: true }),
    Column({ type: 'varchar', length: 40, nullable: true }),
    __metadata("design:type", Object)
], ProductVariant.prototype, "sku", void 0);
__decorate([
    Column({ type: 'varchar', length: 14, nullable: true }),
    __metadata("design:type", Object)
], ProductVariant.prototype, "gtin", void 0);
__decorate([
    Column({ ...moneyColumn, nullable: true }),
    __metadata("design:type", Object)
], ProductVariant.prototype, "msrp", void 0);
__decorate([
    OneToMany(() => Listing, (listing) => listing.variant),
    __metadata("design:type", Object)
], ProductVariant.prototype, "listings", void 0);
ProductVariant = __decorate([
    Entity('product_variants')
], ProductVariant);
export { ProductVariant };
let Region = class Region {
    id;
    name;
    active;
};
__decorate([
    PrimaryGeneratedColumn(),
    __metadata("design:type", Number)
], Region.prototype, "id", void 0);
__decorate([
    Index({ unique: true }),
    Column({ length: 60 }),
    __metadata("design:type", String)
], Region.prototype, "name", void 0);
__decorate([
    Column({ default: true }),
    __metadata("design:type", Boolean)
], Region.prototype, "active", void 0);
Region = __decorate([
    Entity('regions')
], Region);
export { Region };
let Channel = class Channel {
    id;
    name;
    kind;
    active;
};
__decorate([
    PrimaryGeneratedColumn(),
    __metadata("design:type", Number)
], Channel.prototype, "id", void 0);
__decorate([
    Index({ unique: true }),
    Column({ length: 60 }),
    __metadata("design:type", String)
], Channel.prototype, "name", void 0);
__decorate([
    Column({ type: 'simple-enum', enum: ['online', 'in_store'] }),
    __metadata("design:type", String)
], Channel.prototype, "kind", void 0);
__decorate([
    Column({ default: true }),
    __metadata("design:type", Boolean)
], Channel.prototype, "active", void 0);
Channel = __decorate([
    Entity('channels')
], Channel);
export { Channel };
let Store = class Store {
    id;
    name;
    channelId;
    channel;
    regionId;
    region;
    deliveryFee;
    brandId;
    active;
    listings;
};
__decorate([
    PrimaryGeneratedColumn(),
    __metadata("design:type", Number)
], Store.prototype, "id", void 0);
__decorate([
    Index({ unique: true }),
    Column({ length: 100 }),
    __metadata("design:type", String)
], Store.prototype, "name", void 0);
__decorate([
    Column(),
    __metadata("design:type", Number)
], Store.prototype, "channelId", void 0);
__decorate([
    ManyToOne(() => Channel, { nullable: false }),
    JoinColumn({ name: 'channelId' }),
    __metadata("design:type", Object)
], Store.prototype, "channel", void 0);
__decorate([
    Column(),
    __metadata("design:type", Number)
], Store.prototype, "regionId", void 0);
__decorate([
    ManyToOne(() => Region, { nullable: false }),
    JoinColumn({ name: 'regionId' }),
    __metadata("design:type", Object)
], Store.prototype, "region", void 0);
__decorate([
    Column({ ...moneyColumn, default: 0 }),
    __metadata("design:type", Number)
], Store.prototype, "deliveryFee", void 0);
__decorate([
    Column({ type: 'int', nullable: true }),
    __metadata("design:type", Object)
], Store.prototype, "brandId", void 0);
__decorate([
    Column({ default: true }),
    __metadata("design:type", Boolean)
], Store.prototype, "active", void 0);
__decorate([
    OneToMany(() => Listing, (listing) => listing.store),
    __metadata("design:type", Object)
], Store.prototype, "listings", void 0);
Store = __decorate([
    Entity('stores')
], Store);
export { Store };
let Listing = class Listing {
    id;
    variantId;
    variant;
    storeId;
    store;
    currentPrice;
    lastObservedAt;
    lastVerified;
    lastSource;
};
__decorate([
    PrimaryGeneratedColumn(),
    __metadata("design:type", Number)
], Listing.prototype, "id", void 0);
__decorate([
    Column(),
    __metadata("design:type", Number)
], Listing.prototype, "variantId", void 0);
__decorate([
    ManyToOne(() => ProductVariant, (variant) => variant.listings, { nullable: false, onDelete: 'CASCADE' }),
    JoinColumn({ name: 'variantId' }),
    __metadata("design:type", Object)
], Listing.prototype, "variant", void 0);
__decorate([
    Column(),
    __metadata("design:type", Number)
], Listing.prototype, "storeId", void 0);
__decorate([
    ManyToOne(() => Store, (store) => store.listings, { nullable: false }),
    JoinColumn({ name: 'storeId' }),
    __metadata("design:type", Object)
], Listing.prototype, "store", void 0);
__decorate([
    Column({ ...moneyColumn, nullable: true }),
    __metadata("design:type", Object)
], Listing.prototype, "currentPrice", void 0);
__decorate([
    Column({ type: 'datetime', nullable: true }),
    __metadata("design:type", Object)
], Listing.prototype, "lastObservedAt", void 0);
__decorate([
    Column({ default: false }),
    __metadata("design:type", Boolean)
], Listing.prototype, "lastVerified", void 0);
__decorate([
    Column({ type: 'varchar', length: 12, nullable: true }),
    __metadata("design:type", Object)
], Listing.prototype, "lastSource", void 0);
Listing = __decorate([
    Entity('listings'),
    Unique(['variantId', 'storeId'])
], Listing);
export { Listing };
//# sourceMappingURL=catalog.entities.js.map