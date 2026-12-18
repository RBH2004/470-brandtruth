export interface OrderLine {
    customer: string;
    productId: number;
    date: Date;
    amount: number;
}
export interface GatewayRow {
    productId: number;
    firstBuyers: number;
    firstPurchaseShare: number;
    repeatRate: number;
    avgFollowOnSpend: number;
    normalizedFollowOn: number;
    score: number;
    paths: Array<{
        toProductId: number;
        customers: number;
    }>;
}
export declare function computeGatewayScores(lines: OrderLine[], repeatWindowDays?: number): GatewayRow[];
export declare const isSha256Hex: (value: string) => boolean;
