import { BillItem, Person, PersonTotal } from '@/types';
import { roundToTwo } from '@/lib';

/**
 * Calculate how much each person owes based on their claimed items
 * Proportionally distributes tax and tip based on items total
 */
export function calculateSplit(
    items: BillItem[],
    tax: number,
    tip: number,
    people: Person[]
): PersonTotal[] {
    // Calculate subtotal
    const subtotal = items.reduce(
        (sum, item) => sum + item.price * item.quantity,
        0
    );

    // Calculate each person's share
    const personTotals: PersonTotal[] = people.map((person) => {
        // Get items assigned to this person
        const personItems = items
            .filter((item) => item.assignedTo.includes(person.id))
            .map((item) => {
                // If item is shared, split the cost
                const splitCount = item.assignedTo.length;
                const itemCost = (item.price * item.quantity) / splitCount;
                return {
                    name: item.name,
                    price: item.price,
                    split: splitCount,
                };
            });

        // Calculate this person's items total
        const itemsTotal = items
            .filter((item) => item.assignedTo.includes(person.id))
            .reduce((sum, item) => {
                const splitCount = item.assignedTo.length;
                return sum + (item.price * item.quantity) / splitCount;
            }, 0);

        // Calculate proportion of subtotal
        const proportion = subtotal > 0 ? itemsTotal / subtotal : 0;

        // Calculate proportional tax and tip
        const taxShare = roundToTwo(tax * proportion);
        const tipShare = roundToTwo(tip * proportion);

        // Calculate grand total
        const grandTotal = roundToTwo(itemsTotal + taxShare + tipShare);

        return {
            personId: person.id,
            personName: person.name,
            itemsTotal: roundToTwo(itemsTotal),
            taxShare,
            tipShare,
            grandTotal,
            items: personItems,
        };
    });

    return personTotals;
}

/**
 * Calculate the total of all unassigned items
 */
export function calculateUnassigned(items: BillItem[]): number {
    return items
        .filter((item) => item.assignedTo.length === 0)
        .reduce((sum, item) => sum + item.price * item.quantity, 0);
}

/**
 * Validate that all items are assigned
 */
export function validateAllAssigned(items: BillItem[]): boolean {
    return items.every((item) => item.assignedTo.length > 0);
}

/**
 * Get summary statistics
 */
export function getSplitSummary(
    items: BillItem[],
    tax: number,
    tip: number
): {
    subtotal: number;
    tax: number;
    tip: number;
    total: number;
    assignedTotal: number;
    unassignedTotal: number;
    itemCount: number;
    assignedCount: number;
} {
    const subtotal = items.reduce(
        (sum, item) => sum + item.price * item.quantity,
        0
    );

    const assignedItems = items.filter((item) => item.assignedTo.length > 0);
    const unassignedItems = items.filter((item) => item.assignedTo.length === 0);

    const assignedTotal = assignedItems.reduce(
        (sum, item) => sum + item.price * item.quantity,
        0
    );

    const unassignedTotal = unassignedItems.reduce(
        (sum, item) => sum + item.price * item.quantity,
        0
    );

    return {
        subtotal: roundToTwo(subtotal),
        tax: roundToTwo(tax),
        tip: roundToTwo(tip),
        total: roundToTwo(subtotal + tax + tip),
        assignedTotal: roundToTwo(assignedTotal),
        unassignedTotal: roundToTwo(unassignedTotal),
        itemCount: items.length,
        assignedCount: assignedItems.length,
    };
}
