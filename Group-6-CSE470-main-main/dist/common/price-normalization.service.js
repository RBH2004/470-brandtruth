var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
import { Injectable } from '@nestjs/common';
import { businessRules } from './rules.config.js';
let PriceNormalizationService = class PriceNormalizationService {
    normalizePrice(input) {
        const quantity = Number(input.quantity ?? 1);
        const unit = input.unit ?? 'piece';
        const targetUnit = input.targetUnit ?? unit;
        const total = Number((input.price + (input.vat ? input.price * businessRules.vatRate : 0) + (input.deliveryFee ?? 0)).toFixed(2));
        const baseUnits = this.parseUnitToBase(unit);
        const targetBaseUnits = this.parseUnitToBase(targetUnit);
        if (baseUnits <= 0 || targetBaseUnits <= 0) {
            return { total, perUnit: total, unit: targetUnit, valid: false, message: 'Unsupported unit. Use a standard unit such as piece, g, kg, ml or l.' };
        }
        if (unit !== targetUnit && this.isMismatchedUnit(unit, targetUnit)) {
            return {
                total,
                perUnit: total,
                unit: targetUnit,
                valid: false,
                message: `Mismatched units: ${unit} cannot be converted to ${targetUnit} without a clear quantity conversion.`,
            };
        }
        const perUnit = total / (quantity * (baseUnits / targetBaseUnits));
        return {
            total: Number(total.toFixed(2)),
            perUnit: Number(perUnit.toFixed(2)),
            unit: targetUnit,
            valid: true,
        };
    }
    perUnitPrice(price, packQuantity, unitCode) {
        const dimension = this.dimensionOf(unitCode);
        const base = this.parseUnitToBase(unitCode);
        if (!dimension || base <= 0 || !(packQuantity > 0))
            return null;
        const display = dimension === 'mass' ? { label: 'kg', base: 1000 } : dimension === 'volume' ? { label: 'l', base: 1000 } : { label: 'pcs', base: 1 };
        const amountInDisplayUnits = (packQuantity * base) / display.base;
        return { perUnit: Number((price / amountInDisplayUnits).toFixed(2)), perUnitLabel: display.label };
    }
    parsePack(text) {
        const cleaned = text.toLowerCase().replace(/×/g, 'x').replace(/litre|liter|ltr/g, 'l').replace(/grams?|gm\b/g, 'g').replace(/pieces?|pc\b/g, 'pcs').trim();
        const multi = cleaned.match(/^(\d+)\s*x\s*(\d+(?:\.\d+)?)\s*(kg|g|ml|l|pcs)$/);
        if (multi)
            return { count: Number(multi[1]), amount: Number(multi[2]), unit: multi[3] };
        const single = cleaned.match(/^(\d+(?:\.\d+)?)\s*(kg|g|ml|l|pcs)$/);
        if (single)
            return single[2] === 'pcs' ? { count: Number(single[1]), amount: 1, unit: 'pcs' } : { count: 1, amount: Number(single[1]), unit: single[2] };
        return null;
    }
    normalizeOffer(input) {
        if (!(input.price > 0))
            throw new Error('Price must be greater than zero.');
        const pack = this.parsePack(input.pack);
        if (!pack)
            throw new Error(`Unrecognised pack size "${input.pack}". Use e.g. "500 g", "2 x 500 g", "1.25 L" or "6 pcs".`);
        if (input.compareUnit && this.dimensionOf(input.compareUnit) !== this.dimensionOf(pack.unit)) {
            throw new Error(`Mismatched units: ${pack.unit} (${this.dimensionOf(pack.unit)}) cannot be compared with ${input.compareUnit} (${this.dimensionOf(input.compareUnit) ?? 'unknown'}).`);
        }
        const vat = input.vatIncluded === false ? input.price * businessRules.vatRate : 0;
        const delivery = input.deliveryFee ?? 0;
        const total = Math.round((input.price + vat + delivery) * 100) / 100;
        const totalQuantity = pack.count * pack.amount;
        const unit = this.perUnitPrice(total, totalQuantity, pack.unit);
        return {
            pack,
            totalQuantity,
            unit: pack.unit,
            vatAdded: Math.round(vat * 100) / 100,
            deliveryFee: delivery,
            total,
            perUnit: unit.perUnit,
            perUnitLabel: unit.perUnitLabel,
            explanation: `৳${input.price}${vat ? ` + ৳${Math.round(vat * 100) / 100} VAT` : ''}${delivery ? ` + ৳${delivery} delivery` : ''} = ৳${total} for ${pack.count > 1 ? `${pack.count} × ` : ''}${pack.amount} ${pack.unit} -> ৳${unit.perUnit} per ${unit.perUnitLabel}`,
        };
    }
    dimensionOf(unit) {
        const code = this.unitCode(unit);
        if (code === 'g' || code === 'kg')
            return 'mass';
        if (code === 'ml' || code === 'l')
            return 'volume';
        if (code === 'pcs' || code === 'piece' || code === 'pack' || code === 'box')
            return 'count';
        return null;
    }
    unitCode(unit) {
        return unit.toLowerCase().trim().replace(/^[\d.\s]+/, '').trim();
    }
    parseUnitToBase(unit) {
        const amount = Number.parseFloat(unit.trim()) || 1;
        const code = this.unitCode(unit);
        const factors = { g: 1, kg: 1000, ml: 1, l: 1000, pcs: 1, piece: 1, pack: 1, box: 1 };
        return factors[code] !== undefined ? amount * factors[code] : 0;
    }
    isMismatchedUnit(currentUnit, targetUnit) {
        return this.dimensionOf(currentUnit) !== this.dimensionOf(targetUnit);
    }
};
PriceNormalizationService = __decorate([
    Injectable()
], PriceNormalizationService);
export { PriceNormalizationService };
//# sourceMappingURL=price-normalization.service.js.map