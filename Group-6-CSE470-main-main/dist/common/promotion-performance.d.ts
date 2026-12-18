export interface Window {
    from: Date;
    to: Date;
}
export declare function promotionWindows(startsAt: Date, endsAt: Date): {
    before: Window;
    during: Window;
    after: Window;
    lengthDays: number;
};
export declare function inWindow(date: Date, w: Window, inclusiveEnd?: boolean): boolean;
export declare function percentChange(base: number | null, value: number | null): number | null;
