export declare class MailService {
    private readonly logger;
    private readonly transporter;
    get enabled(): boolean;
    send(to: string, subject: string, text: string): Promise<boolean>;
}
