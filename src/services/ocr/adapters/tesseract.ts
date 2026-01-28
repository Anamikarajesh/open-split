import { createWorker, Worker } from 'tesseract.js';
import { OCRResult } from '@/types';
import { BaseOCRAdapter } from './base';
import { OCR_LANGUAGE } from '@/lib';

/**
 * Tesseract.js OCR Adapter
 * Client-side OCR processing
 */
export class TesseractAdapter extends BaseOCRAdapter {
    private worker: Worker | null = null;

    async initialize(): Promise<void> {
        if (this._isInitialized) return;

        try {
            this.worker = await createWorker(OCR_LANGUAGE, 1, {
                logger: (m) => {
                    if (process.env.NODE_ENV === 'development') {
                        console.log('[Tesseract]', m);
                    }
                },
            });
            this._isInitialized = true;
        } catch (error) {
            console.error('Failed to initialize Tesseract:', error);
            throw new Error('OCR initialization failed');
        }
    }

    async extractText(image: File): Promise<OCRResult> {
        if (!this.worker) {
            await this.initialize();
        }

        try {
            const imageUrl = await this.fileToImageData(image);
            const { data } = await this.worker!.recognize(imageUrl);

            // Clean up the object URL
            URL.revokeObjectURL(imageUrl);

            return {
                text: data.text,
                confidence: data.confidence / 100, // Normalize to 0-1
            };
        } catch (error) {
            console.error('OCR extraction failed:', error);
            throw new Error('Failed to extract text from image');
        }
    }

    terminate(): void {
        if (this.worker) {
            this.worker.terminate();
            this.worker = null;
            this._isInitialized = false;
        }
    }
}

// Export singleton instance
export const tesseractAdapter = new TesseractAdapter();
