export type PlanCode = 'free' | 'pro';
export interface PlanLimits {
    maxCompetitors: number;
    maxUploadRows: number;
    maxUploadBytes: number;
    monthlyExports: number;
}
export declare const planCatalog: Array<{
    code: PlanCode;
    name: string;
    priceMonthly: number;
    description: string;
} & PlanLimits>;
export declare function luhnValid(cardNumber: string): boolean;
export type SandboxResult = {
    status: 'succeeded';
    reference: string;
} | {
    status: 'failed';
    reason: string;
};
export declare function sandboxCharge(cardNumber: string, reference: string): SandboxResult;
export declare function invoiceNumber(issuedAt: Date, sequence: number): string;
export declare function limitError(what: string, used: number, adding: number, limit: number, plan: string): string | null;
