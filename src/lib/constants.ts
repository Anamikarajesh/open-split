// App constants
export const APP_NAME = 'SmartSplit';
export const APP_DESCRIPTION = 'Split bills easily with friends using OCR';

// Default values
export const DEFAULT_TAX_RATE = 0; // Percentage
export const DEFAULT_TIP_RATE = 0; // Percentage

// OCR Settings
export const OCR_LANGUAGE = 'eng';
export const MIN_CONFIDENCE = 0.6;

// Animation settings
export const SPRING_CONFIG = {
    type: 'spring' as const,
    stiffness: 300,
    damping: 30,
};

export const FADE_IN = {
    initial: { opacity: 0, y: 20 },
    animate: { opacity: 1, y: 0 },
    exit: { opacity: 0, y: -20 },
};

// Local storage keys
export const STORAGE_KEYS = {
    BILL_DATA: 'smartsplit_bill',
    PEOPLE: 'smartsplit_people',
    SETTINGS: 'smartsplit_settings',
} as const;
