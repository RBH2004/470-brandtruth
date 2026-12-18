export const decimalTransformer = {
    to: (value) => value,
    from: (value) => (value === null || value === undefined ? null : Number(value)),
};
export const moneyColumn = {
    type: 'decimal',
    precision: 12,
    scale: 2,
    transformer: decimalTransformer,
};
//# sourceMappingURL=column-transformers.js.map