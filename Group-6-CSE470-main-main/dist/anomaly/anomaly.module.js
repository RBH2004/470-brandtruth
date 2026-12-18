var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
import { Module } from '@nestjs/common';
import { OutcomeModule } from '../submission/outcome.module.js';
import { AnomalyController } from './anomaly.controller.js';
import { AnomalyService } from './anomaly.service.js';
let AnomalyModule = class AnomalyModule {
};
AnomalyModule = __decorate([
    Module({
        imports: [OutcomeModule],
        controllers: [AnomalyController],
        providers: [AnomalyService],
        exports: [AnomalyService],
    })
], AnomalyModule);
export { AnomalyModule };
//# sourceMappingURL=anomaly.module.js.map