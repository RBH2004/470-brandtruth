var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ScheduleModule } from '@nestjs/schedule';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AdminModule } from './admin/admin.module.js';
import { AnomalyModule } from './anomaly/anomaly.module.js';
import { ApiModule } from './api/api.module.js';
import { AuditModule } from './audit/audit.module.js';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { AuthModule } from './auth/auth.module.js';
import { BasketModule } from './basket/basket.module.js';
import { BenchmarkModule } from './benchmark/benchmark.module.js';
import { BillingModule } from './billing/billing.module.js';
import { BrandAccountModule } from './brand-account/brand-account.module.js';
import { BrandCatalogModule } from './brand-catalog/brand-catalog.module.js';
import { BrandPromotionModule } from './brand-promotion/brand-promotion.module.js';
import { BrandSentimentModule } from './brand-sentiment/brand-sentiment.module.js';
import { ComplianceModule } from './compliance/compliance.module.js';
import { GatewayModule } from './gateway/gateway.module.js';
import { MarketTrendModule } from './market-trends/market-trends.module.js';
import { PricingSimulatorModule } from './pricing-simulator/pricing-simulator.module.js';
import { CatalogModule } from './catalog/catalog.module.js';
import { ConcernModule } from './concern/concern.module.js';
import { buildDataSourceOptions } from './database/database.config.js';
import { DiscountModule } from './discount/discount.module.js';
import { ForecastModule } from './forecast/forecast.module.js';
import { MatchingModule } from './matching/matching.module.js';
import { MlModule } from './ml/ml.module.js';
import { ModerationModule } from './moderation/moderation.module.js';
import { NotificationModule } from './notification/notification.module.js';
import { PrivacyModule } from './privacy/privacy.module.js';
import { ProvenanceModule } from './provenance/provenance.module.js';
import { ReputationModule } from './reputation/reputation.module.js';
import { ReviewModule } from './review/review.module.js';
import { SubmissionModule } from './submission/submission.module.js';
import { VerificationModule } from './verification/verification.module.js';
import { WatchlistModule } from './watchlist/watchlist.module.js';
let AppModule = class AppModule {
};
AppModule = __decorate([
    Module({
        imports: [
            ConfigModule.forRoot({ isGlobal: true }),
            ScheduleModule.forRoot(),
            TypeOrmModule.forRootAsync({ useFactory: () => buildDataSourceOptions() }),
            AuditModule,
            MlModule,
            AuthModule,
            CatalogModule,
            DiscountModule,
            SubmissionModule,
            VerificationModule,
            ModerationModule,
            NotificationModule,
            WatchlistModule,
            ConcernModule,
            ReviewModule,
            BasketModule,
            BrandAccountModule,
            BrandCatalogModule,
            BenchmarkModule,
            ComplianceModule,
            MarketTrendModule,
            GatewayModule,
            BrandPromotionModule,
            BrandSentimentModule,
            PricingSimulatorModule,
            BillingModule,
            MatchingModule,
            AnomalyModule,
            ReputationModule,
            ForecastModule,
            PrivacyModule,
            ProvenanceModule,
            AdminModule,
            ApiModule,
        ],
        controllers: [AppController],
        providers: [AppService],
    })
], AppModule);
export { AppModule };
//# sourceMappingURL=app.module.js.map