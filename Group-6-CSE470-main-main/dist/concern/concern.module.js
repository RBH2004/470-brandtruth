var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Product } from '../entities/catalog.entities.js';
import { Concern, ConcernMessage } from '../entities/engagement.entities.js';
import { User } from '../entities/user.entity.js';
import { MlModule } from '../ml/ml.module.js';
import { NotificationModule } from '../notification/notification.module.js';
import { ConcernController } from './concern.controller.js';
import { ConcernService } from './concern.service.js';
let ConcernModule = class ConcernModule {
};
ConcernModule = __decorate([
    Module({
        imports: [TypeOrmModule.forFeature([Concern, ConcernMessage, Product, User]), NotificationModule, MlModule],
        controllers: [ConcernController],
        providers: [ConcernService],
    })
], ConcernModule);
export { ConcernModule };
//# sourceMappingURL=concern.module.js.map