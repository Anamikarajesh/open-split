'use client';

import React, { createContext, useContext, useReducer, ReactNode } from 'react';
import { BillItem, BillState } from '@/types';
import { generateId } from '@/lib';

// Action types
type BillAction =
    | { type: 'SET_ITEMS'; payload: BillItem[] }
    | { type: 'ADD_ITEM'; payload: Omit<BillItem, 'id' | 'assignedTo'> }
    | { type: 'REMOVE_ITEM'; payload: string }
    | { type: 'UPDATE_ITEM'; payload: { id: string; updates: Partial<BillItem> } }
    | { type: 'ASSIGN_ITEM'; payload: { itemId: string; personId: string } }
    | { type: 'UNASSIGN_ITEM'; payload: { itemId: string; personId: string } }
    | { type: 'TOGGLE_ASSIGNMENT'; payload: { itemId: string; personId: string } }
    | { type: 'SET_TAX'; payload: number }
    | { type: 'SET_TIP'; payload: number }
    | { type: 'SET_PROCESSING'; payload: boolean }
    | { type: 'SET_ERROR'; payload: string | null }
    | { type: 'RESET' };

// Initial state
const initialState: BillState = {
    items: [],
    tax: 0,
    tip: 0,
    isProcessing: false,
    error: null,
};

// Reducer
function billReducer(state: BillState, action: BillAction): BillState {
    switch (action.type) {
        case 'SET_ITEMS':
            return { ...state, items: action.payload, error: null };

        case 'ADD_ITEM':
            return {
                ...state,
                items: [
                    ...state.items,
                    { ...action.payload, id: generateId(), assignedTo: [] },
                ],
            };

        case 'REMOVE_ITEM':
            return {
                ...state,
                items: state.items.filter((item) => item.id !== action.payload),
            };

        case 'UPDATE_ITEM':
            return {
                ...state,
                items: state.items.map((item) =>
                    item.id === action.payload.id
                        ? { ...item, ...action.payload.updates }
                        : item
                ),
            };

        case 'ASSIGN_ITEM':
            return {
                ...state,
                items: state.items.map((item) =>
                    item.id === action.payload.itemId &&
                        !item.assignedTo.includes(action.payload.personId)
                        ? { ...item, assignedTo: [...item.assignedTo, action.payload.personId] }
                        : item
                ),
            };

        case 'UNASSIGN_ITEM':
            return {
                ...state,
                items: state.items.map((item) =>
                    item.id === action.payload.itemId
                        ? {
                            ...item,
                            assignedTo: item.assignedTo.filter(
                                (id) => id !== action.payload.personId
                            ),
                        }
                        : item
                ),
            };

        case 'TOGGLE_ASSIGNMENT': {
            const { itemId, personId } = action.payload;
            return {
                ...state,
                items: state.items.map((item) => {
                    if (item.id !== itemId) return item;
                    const isAssigned = item.assignedTo.includes(personId);
                    return {
                        ...item,
                        assignedTo: isAssigned
                            ? item.assignedTo.filter((id) => id !== personId)
                            : [...item.assignedTo, personId],
                    };
                }),
            };
        }

        case 'SET_TAX':
            return { ...state, tax: action.payload };

        case 'SET_TIP':
            return { ...state, tip: action.payload };

        case 'SET_PROCESSING':
            return { ...state, isProcessing: action.payload };

        case 'SET_ERROR':
            return { ...state, error: action.payload };

        case 'RESET':
            return initialState;

        default:
            return state;
    }
}

// Context
interface BillContextType {
    state: BillState;
    dispatch: React.Dispatch<BillAction>;
    // Helper functions
    subtotal: number;
    total: number;
}

const BillContext = createContext<BillContextType | undefined>(undefined);

// Provider
export function BillProvider({ children }: { children: ReactNode }) {
    const [state, dispatch] = useReducer(billReducer, initialState);

    // Calculate subtotal from items
    const subtotal = state.items.reduce(
        (sum, item) => sum + item.price * item.quantity,
        0
    );

    // Calculate total with tax and tip
    const total = subtotal + state.tax + state.tip;

    return (
        <BillContext.Provider value={{ state, dispatch, subtotal, total }}>
            {children}
        </BillContext.Provider>
    );
}

// Hook
export function useBillContext() {
    const context = useContext(BillContext);
    if (context === undefined) {
        throw new Error('useBillContext must be used within a BillProvider');
    }
    return context;
}

// Export action creators for convenience
export const billActions = {
    setItems: (items: BillItem[]): BillAction => ({ type: 'SET_ITEMS', payload: items }),
    addItem: (item: Omit<BillItem, 'id' | 'assignedTo'>): BillAction => ({
        type: 'ADD_ITEM',
        payload: item,
    }),
    removeItem: (id: string): BillAction => ({ type: 'REMOVE_ITEM', payload: id }),
    updateItem: (id: string, updates: Partial<BillItem>): BillAction => ({
        type: 'UPDATE_ITEM',
        payload: { id, updates },
    }),
    assignItem: (itemId: string, personId: string): BillAction => ({
        type: 'ASSIGN_ITEM',
        payload: { itemId, personId },
    }),
    unassignItem: (itemId: string, personId: string): BillAction => ({
        type: 'UNASSIGN_ITEM',
        payload: { itemId, personId },
    }),
    toggleAssignment: (itemId: string, personId: string): BillAction => ({
        type: 'TOGGLE_ASSIGNMENT',
        payload: { itemId, personId },
    }),
    setTax: (tax: number): BillAction => ({ type: 'SET_TAX', payload: tax }),
    setTip: (tip: number): BillAction => ({ type: 'SET_TIP', payload: tip }),
    setProcessing: (isProcessing: boolean): BillAction => ({
        type: 'SET_PROCESSING',
        payload: isProcessing,
    }),
    setError: (error: string | null): BillAction => ({
        type: 'SET_ERROR',
        payload: error,
    }),
    reset: (): BillAction => ({ type: 'RESET' }),
};
