// OCR types
export interface OCRResult {
    text: string;
    confidence: number;
}

export interface IOCRAdapter {
    initialize(): Promise<void>;
    extractText(image: File): Promise<OCRResult>;
    terminate(): void;
    isInitialized: boolean;
}

export interface OCRProgress {
    status: string;
    progress: number;
}
