// Predefined expense categories
export const EXPENSE_CATEGORIES = [
    { id: 'food', name: 'Food & Drinks', icon: '🍕', color: '#F59E0B' },
    { id: 'transport', name: 'Transportation', icon: '🚗', color: '#3B82F6' },
    { id: 'shopping', name: 'Shopping', icon: '🛍️', color: '#EC4899' },
    { id: 'entertainment', name: 'Entertainment', icon: '🎬', color: '#8B5CF6' },
    { id: 'bills', name: 'Bills & Utilities', icon: '📄', color: '#6B7280' },
    { id: 'travel', name: 'Travel', icon: '✈️', color: '#10B981' },
    { id: 'gifts', name: 'Gifts', icon: '🎁', color: '#EF4444' },
    { id: 'health', name: 'Health', icon: '💊', color: '#14B8A6' },
    { id: 'other', name: 'Other', icon: '📦', color: '#6B7280' },
] as const;

export type CategoryId = typeof EXPENSE_CATEGORIES[number]['id'];

export function getCategoryById(id: string) {
    return EXPENSE_CATEGORIES.find((c) => c.id === id) || EXPENSE_CATEGORIES[8]; // default to "other"
}
