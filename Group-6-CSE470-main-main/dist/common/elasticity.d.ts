export interface DemandPoint {
    price: number;
    quantity: number;
}
export interface ElasticityModel {
    elasticity: number;
    intercept: number;
    r2: number;
    points: number;
    warning: string | null;
}
export declare function fitLogLog(data: DemandPoint[]): ElasticityModel | null;
export declare function predictQuantity(model: Pick<ElasticityModel, 'elasticity' | 'intercept'>, price: number): number;
export declare function describeElasticity(b: number): string;
