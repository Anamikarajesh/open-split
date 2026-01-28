// Bill types
export interface BillItem {
    id: string;
    name: string;
    price: number;
    quantity: number;
    assignedTo: string[]; // Array of person IDs
}

export interface BillData {
    items: BillItem[];
    subtotal: number;
    tax: number;
    tip: number;
    total: number;
}

export interface BillState {
    items: BillItem[];
    tax: number;
    tip: number;
    isProcessing: boolean;
    error: string | null;
}
