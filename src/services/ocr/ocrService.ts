import { BillItem, IOCRAdapter } from '@/types';
import { tesseractAdapter } from './adapters';
import { parseReceiptText } from '../parser';

/**
 * OCR Service
 * Handles OCR processing and text parsing
 */
export class OCRService {
    private adapter: IOCRAdapter;

    constructor(adapter: IOCRAdapter = tesseractAdapter) {
        this.adapter = adapter;
    }

    /**
     * Initialize the OCR engine
     */
    async initialize(): Promise<void> {
        if (!this.adapter.isInitialized) {
            await this.adapter.initialize();
        }
    }

    /**
     * Process a receipt image and extract bill items
     */
    async processReceipt(image: File): Promise<{
        items: BillItem[];
        rawText: string;
        confidence: number;
    }> {
        // Ensure adapter is initialized
        await this.initialize();

        // Extract text from image
        const result = await this.adapter.extractText(image);

        // Parse the text into structured items
        const items = parseReceiptText(result.text);

        return {
            items,
            rawText: result.text,
            confidence: result.confidence,
        };
    }

    /**
     * Clean up resources
     */
    terminate(): void {
        this.adapter.terminate();
    }
}

// Export singleton instance
export const ocrService = new OCRService();
