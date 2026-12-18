export interface Suppressible<T> {
    value: T | null;
    suppressed: boolean;
}
export declare function suppressSmallGroup<T>(value: T, distinctCustomers: number, minimum?: number): Suppressible<T>;
export declare function distinctCount(keys: Array<string | number | null | undefined>): number;
