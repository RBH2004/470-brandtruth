export interface ParsedCsv {
    headers: string[];
    rows: Array<{
        line: number;
        values: Record<string, string>;
    }>;
}
export declare function parseCsvLine(line: string): string[];
export declare function parseCsv(text: string): ParsedCsv;
export declare function csvCell(value: unknown): string;
export declare function toCsv(headers: string[], rows: unknown[][]): string;
