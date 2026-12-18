var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var SentimentClient_1;
import { Injectable, Logger } from '@nestjs/common';
import { ruleBasedSentiment } from '../common/sentiment-rules.js';
let SentimentClient = SentimentClient_1 = class SentimentClient {
    logger = new Logger(SentimentClient_1.name);
    baseUrl = process.env.PYTHON_SERVICE_URL ?? 'http://127.0.0.1:5001';
    async classify(texts) {
        if (texts.length === 0)
            return [];
        try {
            const results = [];
            for (let i = 0; i < texts.length; i += 200) {
                const batch = texts.slice(i, i + 200);
                const res = await fetch(`${this.baseUrl}/api/sentiment`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ texts: batch }),
                    signal: AbortSignal.timeout(2000),
                });
                if (!res.ok)
                    throw new Error(`HTTP ${res.status}`);
                const body = (await res.json());
                if (body.results?.length !== batch.length)
                    throw new Error('unexpected response');
                results.push(...body.results.map((r) => ({ label: r.label, confidence: r.confidence, source: 'ml' })));
            }
            return results;
        }
        catch (error) {
            this.logger.debug(`Python sentiment unavailable (${error.message}); using keyword rules.`);
            return texts.map((text) => ({ label: ruleBasedSentiment(text), confidence: null, source: 'rules' }));
        }
    }
};
SentimentClient = SentimentClient_1 = __decorate([
    Injectable()
], SentimentClient);
export { SentimentClient };
//# sourceMappingURL=sentiment.client.js.map