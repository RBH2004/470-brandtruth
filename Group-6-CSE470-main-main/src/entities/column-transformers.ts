import type { ValueTransformer } from 'typeorm';

/**
 * MySQL returns DECIMAL columns as strings (to avoid float rounding),
 * while SQLite returns numbers. This transformer makes both return a
 * plain JavaScript number so the rest of the code never has to care.
 */
export const decimalTransformer: ValueTransformer = {
  to: (value: number | null | undefined) => value,
  from: (value: string | number | null) => (value === null || value === undefined ? null : Number(value)),
};

/** Shared column options for money values (BDT, 2 decimal places). */
export const moneyColumn = {
  type: 'decimal' as const,
  precision: 12,
  scale: 2,
  transformer: decimalTransformer,
};
