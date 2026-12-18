export interface UploadedEvidenceFile {
    originalname: string;
    mimetype: string;
    size: number;
    buffer: Buffer;
}
export declare function detectFileType(buffer: Buffer): string | null;
export declare class EvidenceStorageService {
    private readonly directory;
    validate(files: UploadedEvidenceFile[]): void;
    save(file: UploadedEvidenceFile): Promise<string>;
    remove(storedName: string): Promise<void>;
    pathOf(storedName: string): string;
}
