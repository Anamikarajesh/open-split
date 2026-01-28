import { IOCRAdapter, OCRResult } from '@/types';

/**
 * Base OCR Adapter Interface
 * All OCR providers must implement this interface
 */
export abstract class BaseOCRAdapter implements IOCRAdapter {
    protected _isInitialized = false;

    get isInitialized(): boolean {
        return this._isInitialized;
    }

    abstract initialize(): Promise<void>;
    abstract extractText(image: File): Promise<OCRResult>;
    abstract terminate(): void;

    /**
     * Convert File to base64 string
     */
    protected async fileToBase64(file: File): Promise<string> {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => resolve(reader.result as string);
            reader.onerror = reject;
            reader.readAsDataURL(file);
        });
    }

    /**
     * Convert File to ImageData
     */
    protected async fileToImageData(file: File): Promise<string> {
        return URL.createObjectURL(file);
    }
}
