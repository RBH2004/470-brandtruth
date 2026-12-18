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

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    ScheduleModule.forRoot(),
    // MySQL or SQLite, decided by DB_TYPE (see database/database.config.ts)
    TypeOrmModule.forRootAsync({ useFactory: () => buildDataSourceOptions() }),
    AuditModule, // P8 append-only audit trail (global)
    MlModule, // Python ML clients with TypeScript fallbacks (global)
    AuthModule,
    CatalogModule, // C1, C2
    DiscountModule, // C3
    SubmissionModule, // C4
    VerificationModule, // C5
    ModerationModule, // P6 moderation & dispute console (+ appeals)
    NotificationModule, // in-app + email notifications (C6, C7)
    WatchlistModule, // C6
    ConcernModule, // C7
    ReviewModule, // C8
    BasketModule, // C9
    BrandAccountModule, // B1 brand verification & team workspace
    BrandCatalogModule, // B2 catalog & official price feed
    BenchmarkModule, // B3 competitor price benchmarking
    ComplianceModule, // B4 MAP monitoring
    MarketTrendModule, // B5 market trend & demand dashboard
    GatewayModule, // B6 gateway products
    BrandPromotionModule, // B7 promotion performance & honesty pre-check
    BrandSentimentModule, // B8 sentiment & perception insights
    PricingSimulatorModule, // B9 what-if pricing simulator
    BillingModule, // B10 subscription plans
    MatchingModule, // P1 cross-catalog product matching
    AnomalyModule, // P3 suspicious price & manipulation detection
    ReputationModule, // P4 contributor & source trust
    ForecastModule, // P5 14-day price forecast
    PrivacyModule, // P7 privacy & anonymization
    ProvenanceModule, // P8 price provenance ("Why verified?")
    AdminModule, // P9 admin dashboard & master data
    ApiModule, // health + Python bridge
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
