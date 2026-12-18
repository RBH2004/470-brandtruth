export declare class MlClient {
    private readonly logger;
    private readonly baseUrl;
    disabled: boolean;
    post<T>(path: string, body: unknown, timeoutMs?: number): Promise<T | null>;
    get<T>(path: string, timeoutMs?: number): Promise<T | null>;
}
