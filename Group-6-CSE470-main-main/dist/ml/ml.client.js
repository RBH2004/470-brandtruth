var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var MlClient_1;
import { Injectable, Logger } from '@nestjs/common';
let MlClient = MlClient_1 = class MlClient {
    logger = new Logger(MlClient_1.name);
    baseUrl = process.env.PYTHON_SERVICE_URL ?? 'http://127.0.0.1:5001';
    disabled = process.env.ML_DISABLED === 'true';
    async post(path, body, timeoutMs = 3000) {
        if (this.disabled)
            return null;
        try {
            const res = await fetch(`${this.baseUrl}${path}`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(body),
                signal: AbortSignal.timeout(timeoutMs),
            });
            if (!res.ok)
                throw new Error(`HTTP ${res.status}`);
            return (await res.json());
        }
        catch (error) {
            this.logger.debug(`Python ${path} unavailable (${error.message}); using the TypeScript fallback.`);
            return null;
        }
    }
    async get(path, timeoutMs = 2000) {
        if (this.disabled)
            return null;
        try {
            const res = await fetch(`${this.baseUrl}${path}`, { signal: AbortSignal.timeout(timeoutMs) });
            if (!res.ok)
                throw new Error(`HTTP ${res.status}`);
            return (await res.json());
        }
        catch {
            return null;
        }
    }
};
MlClient = MlClient_1 = __decorate([
    Injectable()
], MlClient);
export { MlClient };
//# sourceMappingURL=ml.client.js.map