import type { ValueTransformer } from 'typeorm';
export declare const decimalTransformer: ValueTransformer;
export declare const moneyColumn: {
    type: "decimal";
    precision: number;
    scale: number;
    transformer: ValueTransformer;
};
