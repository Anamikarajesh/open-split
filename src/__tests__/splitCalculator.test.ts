import { describe, it, expect } from 'vitest';
import {
    calculateSplit,
    getSplitSummary,
    calculateUnassigned,
    validateAllAssigned,
} from '@/services/calculator';
import { BillItem, Person } from '@/types';

// Test data
const createItem = (
    id: string,
    name: string,
    price: number,
    assignedTo: string[] = []
): BillItem => ({
    id,
    name,
    price,
    quantity: 1,
    assignedTo,
});

const createPerson = (id: string, name: string): Person => ({
    id,
    name,
    color: '#8B5CF6',
});

describe('calculateSplit', () => {
    it('should calculate equal split among people', () => {
        const items: BillItem[] = [
            createItem('1', 'Burger', 10, ['alice', 'bob']),
            createItem('2', 'Fries', 5, ['alice', 'bob']),
        ];
        const people: Person[] = [
            createPerson('alice', 'Alice'),
            createPerson('bob', 'Bob'),
        ];

        const result = calculateSplit(items, 0, 0, people);

        expect(result).toHaveLength(2);
        expect(result[0].grandTotal).toBe(7.5); // (10/2 + 5/2)
        expect(result[1].grandTotal).toBe(7.5);
    });

    it('should handle unequal split with different items', () => {
        const items: BillItem[] = [
            createItem('1', 'Steak', 30, ['alice']),
            createItem('2', 'Salad', 10, ['bob']),
        ];
        const people: Person[] = [
            createPerson('alice', 'Alice'),
            createPerson('bob', 'Bob'),
        ];

        const result = calculateSplit(items, 0, 0, people);

        expect(result.find((r) => r.personId === 'alice')?.grandTotal).toBe(30);
        expect(result.find((r) => r.personId === 'bob')?.grandTotal).toBe(10);
    });

    it('should proportionally distribute tax based on items total', () => {
        const items: BillItem[] = [
            createItem('1', 'Expensive', 80, ['alice']),
            createItem('2', 'Cheap', 20, ['bob']),
        ];
        const people: Person[] = [
            createPerson('alice', 'Alice'),
            createPerson('bob', 'Bob'),
        ];
        const tax = 10; // $10 tax on $100 subtotal

        const result = calculateSplit(items, tax, 0, people);

        // Alice has 80% of subtotal, so 80% of tax = $8
        expect(result.find((r) => r.personId === 'alice')?.taxShare).toBe(8);
        // Bob has 20% of subtotal, so 20% of tax = $2
        expect(result.find((r) => r.personId === 'bob')?.taxShare).toBe(2);
    });

    it('should proportionally distribute tip based on items total', () => {
        const items: BillItem[] = [
            createItem('1', 'Item A', 60, ['alice']),
            createItem('2', 'Item B', 40, ['bob']),
        ];
        const people: Person[] = [
            createPerson('alice', 'Alice'),
            createPerson('bob', 'Bob'),
        ];
        const tip = 20; // $20 tip

        const result = calculateSplit(items, 0, tip, people);

        // Alice has 60% so $12 tip, Bob has 40% so $8 tip
        expect(result.find((r) => r.personId === 'alice')?.tipShare).toBe(12);
        expect(result.find((r) => r.personId === 'bob')?.tipShare).toBe(8);
    });

    it('should handle shared items correctly', () => {
        const items: BillItem[] = [
            createItem('1', 'Pizza', 24, ['alice', 'bob', 'charlie']),
        ];
        const people: Person[] = [
            createPerson('alice', 'Alice'),
            createPerson('bob', 'Bob'),
            createPerson('charlie', 'Charlie'),
        ];

        const result = calculateSplit(items, 0, 0, people);

        // Each person pays $8 (24/3)
        expect(result[0].grandTotal).toBe(8);
        expect(result[1].grandTotal).toBe(8);
        expect(result[2].grandTotal).toBe(8);
    });

    it('should handle person with no items assigned', () => {
        const items: BillItem[] = [createItem('1', 'Burger', 15, ['alice'])];
        const people: Person[] = [
            createPerson('alice', 'Alice'),
            createPerson('bob', 'Bob'),
        ];

        const result = calculateSplit(items, 0, 0, people);

        expect(result.find((r) => r.personId === 'alice')?.grandTotal).toBe(15);
        expect(result.find((r) => r.personId === 'bob')?.grandTotal).toBe(0);
    });

    it('should handle zero tax and zero tip', () => {
        const items: BillItem[] = [createItem('1', 'Coffee', 5, ['alice'])];
        const people: Person[] = [createPerson('alice', 'Alice')];

        const result = calculateSplit(items, 0, 0, people);

        expect(result[0].taxShare).toBe(0);
        expect(result[0].tipShare).toBe(0);
        expect(result[0].grandTotal).toBe(5);
    });

    it('should calculate grand total correctly with tax and tip', () => {
        const items: BillItem[] = [createItem('1', 'Dinner', 100, ['alice'])];
        const people: Person[] = [createPerson('alice', 'Alice')];
        const tax = 8;
        const tip = 20;

        const result = calculateSplit(items, tax, tip, people);

        expect(result[0].itemsTotal).toBe(100);
        expect(result[0].taxShare).toBe(8);
        expect(result[0].tipShare).toBe(20);
        expect(result[0].grandTotal).toBe(128);
    });
});

describe('getSplitSummary', () => {
    it('should calculate correct subtotal', () => {
        const items: BillItem[] = [
            createItem('1', 'Item 1', 10),
            createItem('2', 'Item 2', 20),
            createItem('3', 'Item 3', 30),
        ];

        const summary = getSplitSummary(items, 0, 0);

        expect(summary.subtotal).toBe(60);
    });

    it('should calculate correct total with tax and tip', () => {
        const items: BillItem[] = [createItem('1', 'Item', 100)];

        const summary = getSplitSummary(items, 10, 15);

        expect(summary.total).toBe(125);
    });

    it('should track assigned vs unassigned items', () => {
        const items: BillItem[] = [
            createItem('1', 'Assigned', 50, ['alice']),
            createItem('2', 'Unassigned', 30),
        ];

        const summary = getSplitSummary(items, 0, 0);

        expect(summary.assignedCount).toBe(1);
        expect(summary.itemCount).toBe(2);
        expect(summary.assignedTotal).toBe(50);
        expect(summary.unassignedTotal).toBe(30);
    });
});

describe('calculateUnassigned', () => {
    it('should return total of unassigned items', () => {
        const items: BillItem[] = [
            createItem('1', 'Assigned', 100, ['alice']),
            createItem('2', 'Unassigned 1', 25),
            createItem('3', 'Unassigned 2', 15),
        ];

        const unassigned = calculateUnassigned(items);

        expect(unassigned).toBe(40);
    });

    it('should return 0 when all items assigned', () => {
        const items: BillItem[] = [
            createItem('1', 'Item', 50, ['alice']),
            createItem('2', 'Item', 50, ['bob']),
        ];

        const unassigned = calculateUnassigned(items);

        expect(unassigned).toBe(0);
    });
});

describe('validateAllAssigned', () => {
    it('should return true when all items are assigned', () => {
        const items: BillItem[] = [
            createItem('1', 'Item', 10, ['alice']),
            createItem('2', 'Item', 20, ['bob']),
        ];

        expect(validateAllAssigned(items)).toBe(true);
    });

    it('should return false when some items are unassigned', () => {
        const items: BillItem[] = [
            createItem('1', 'Assigned', 10, ['alice']),
            createItem('2', 'Unassigned', 20),
        ];

        expect(validateAllAssigned(items)).toBe(false);
    });

    it('should return true for empty items array', () => {
        expect(validateAllAssigned([])).toBe(true);
    });
});
