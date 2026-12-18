export declare const businessRules: {
    readonly verificationThreshold: 3;
    readonly disputesForModeration: 2;
    readonly minTrust: 0.2;
    readonly maxTrust: 3;
    readonly baselineTrust: 1;
    readonly trustRewardVerified: 0.2;
    readonly trustPenaltyRejected: 0.3;
    readonly duplicateWindowHours: 24;
    readonly maxPercentDeltaForFlag: 0.6;
    readonly medianWindowDays: 30;
    readonly staleDays: {
        readonly online: 14;
        readonly inStore: 30;
    };
    readonly maxEvidenceFiles: 3;
    readonly maxEvidenceBytes: number;
    readonly allowedEvidenceMimeTypes: readonly ["image/jpeg", "image/png", "image/webp", "application/pdf"];
    readonly maxSearchResults: 100;
    readonly historyWindowsDays: readonly [30, 90];
    readonly buyTimingWindowDays: 90;
    readonly buyTimingLowPercentile: 25;
    readonly buyTimingHighPercentile: 75;
    readonly minObservationsForStats: 5;
    readonly inflationWindowDays: 30;
    readonly alertCheckMinutes: 15;
    readonly escalationDays: 5;
    readonly minRating: 1;
    readonly maxRating: 5;
    readonly inviteExpiryHours: 72;
    readonly minAggregateCustomers: 5;
    readonly autoMatchPriceBand: 0.35;
    readonly benchmarkPeriodsDays: readonly [30, 90, 180];
    readonly gatewayRepeatWindowDays: 90;
    readonly gatewayTopN: 10;
    readonly minElasticityPoints: 10;
    readonly invoicePrefix: "BT-INV";
    readonly matchAutoThreshold: 0.85;
    readonly matchReviewThreshold: 0.6;
    readonly matchMinTestPairs: 100;
    readonly vatRate: 0.05;
    readonly channelGapWindowDays: 30;
    readonly anomalyZThreshold: 3;
    readonly anomalyWindowDays: 30;
    readonly anomalyMinPoints: 5;
    readonly isolationScoreThreshold: 0.7;
    readonly burstMaxPerHour: 10;
    readonly collusionMinMutualConfirms: 3;
    readonly anomalyScanMinutes: 60;
    readonly trustLevels: readonly [{
        readonly level: "Restricted";
        readonly min: 0;
    }, {
        readonly level: "Newcomer";
        readonly min: 0.6;
    }, {
        readonly level: "Contributor";
        readonly min: 1.2;
    }, {
        readonly level: "Trusted";
        readonly min: 2;
    }, {
        readonly level: "Guardian";
        readonly min: 2.6;
    }];
    readonly trustRestoreOnAppeal: 0.3;
    readonly trustPenaltyManipulation: 0.5;
    readonly forecastHorizonDays: 14;
    readonly forecastMinObservations: 30;
    readonly forecastStableBandPct: 2;
    readonly forecastBacktestDays: 14;
    readonly minReasonLength: 5;
    readonly appealWindowDays: 14;
    readonly exportFormatVersion: 1;
};
