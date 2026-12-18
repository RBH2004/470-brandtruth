var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { WatchlistService } from '../common/watchlist.service.js';
import { Listing, Product } from '../entities/catalog.entities.js';
import { WatchlistAlert } from '../entities/engagement.entities.js';
import { AnalyticsModule } from '../analytics/analytics.module.js';
import { NotificationModule } from '../notification/notification.module.js';
import { WatchlistAlertService } from './watchlist-alert.service.js';
import { WatchlistController } from './watchlist.controller.js';
let WatchlistModule = class WatchlistModule {
};
WatchlistModule = __decorate([
    Module({
        imports: [TypeOrmModule.forFeature([WatchlistAlert, Product, Listing]), NotificationModule, AnalyticsModule],
        controllers: [WatchlistController],
        providers: [WatchlistAlertService, WatchlistService],
    })
], WatchlistModule);
export { WatchlistModule };
//# sourceMappingURL=watchlist.module.js.map