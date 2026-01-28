import { BillItem } from '@/types';
import { generateId } from '@/lib';

/**
 * Parse receipt text into structured bill items
 * Handles common OCR errors and formats
 */
export function parseReceiptText(text: string): BillItem[] {
    const items: BillItem[] = [];
    const lines = text.split('\n').filter((line) => line.trim());

    // Common price patterns
    const pricePatterns = [
        /\$?\s*(\d+[.,]\d{2})\s*$/,           // $12.99 or 12.99 at end
        /(\d+[.,]\d{2})\s*\$?\s*$/,           // 12.99$ at end
        /\$\s*(\d+[.,]\d{2})/,                // $12.99 anywhere
        /(\d+[.,]\d{2})\s*(?:USD|EUR|GBP)?/i, // 12.99 with currency code
    ];

    // Words to skip (headers, totals, etc.)
    const skipPatterns = [
        /^(sub)?total/i,
        /^tax/i,
        /^tip/i,
        /^discount/i,
        /^payment/i,
        /^change/i,
        /^cash/i,
        /^credit/i,
        /^debit/i,
        /^balance/i,
        /^thank you/i,
        /^receipt/i,
        /^\d{2}[\/\-]\d{2}[\/\-]\d{2,4}/, // Date patterns
        /^\d{1,2}:\d{2}/, // Time patterns
    ];

    for (const line of lines) {
        const trimmedLine = line.trim();

        // Skip if matches exclusion patterns
        if (skipPatterns.some((pattern) => pattern.test(trimmedLine))) {
            continue;
        }

        // Try to extract price
        let price: number | null = null;
        let itemName = trimmedLine;

        for (const pattern of pricePatterns) {
            const match = trimmedLine.match(pattern);
            if (match) {
                const priceStr = match[1].replace(',', '.');
                price = parseFloat(priceStr);
                // Remove the price portion from the item name
                itemName = trimmedLine.replace(pattern, '').trim();
                break;
            }
        }

        // Only add if we found a valid price and name
        if (price !== null && price > 0 && itemName.length > 1) {
            // Clean up item name
            itemName = cleanItemName(itemName);

            if (itemName) {
                items.push({
                    id: generateId(),
                    name: itemName,
                    price: price,
                    quantity: 1,
                    assignedTo: [],
                });
            }
        }
    }

    return items;
}

/**
 * Clean up item name from common OCR artifacts
 */
function cleanItemName(name: string): string {
    return name
        // Fix common OCR mistakes
        .replace(/[|l]/g, (match, offset, str) => {
            // Keep l if it looks like part of a word
            const before = str[offset - 1];
            const after = str[offset + 1];
            if (before?.match(/[a-z]/i) || after?.match(/[a-z]/i)) {
                return 'l';
            }
            return '';
        })
        // Remove leading/trailing special chars
        .replace(/^[\s\-_*#.]+|[\s\-_*#.]+$/g, '')
        // Remove quantity indicators at start (e.g., "2x ", "3 x ")
        .replace(/^\d+\s*[xX]\s*/, '')
        // Clean up whitespace
        .replace(/\s+/g, ' ')
        .trim();
}

/**
 * Extract tax amount from receipt text
 */
export function extractTax(text: string): number {
    const taxPatterns = [
        /tax\s*:?\s*\$?\s*(\d+[.,]\d{2})/i,
        /vat\s*:?\s*\$?\s*(\d+[.,]\d{2})/i,
        /gst\s*:?\s*\$?\s*(\d+[.,]\d{2})/i,
    ];

    for (const pattern of taxPatterns) {
        const match = text.match(pattern);
        if (match) {
            return parseFloat(match[1].replace(',', '.'));
        }
    }

    return 0;
}

/**
 * Extract tip amount from receipt text
 */
export function extractTip(text: string): number {
    const tipPatterns = [
        /tip\s*:?\s*\$?\s*(\d+[.,]\d{2})/i,
        /gratuity\s*:?\s*\$?\s*(\d+[.,]\d{2})/i,
    ];

    for (const pattern of tipPatterns) {
        const match = text.match(pattern);
        if (match) {
            return parseFloat(match[1].replace(',', '.'));
        }
    }

    return 0;
}
