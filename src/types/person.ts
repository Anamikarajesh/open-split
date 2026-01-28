// Person types
export interface Person {
    id: string;
    name: string;
    color: string;
    avatar?: string;
}

export interface PersonTotal {
    personId: string;
    personName: string;
    itemsTotal: number;
    taxShare: number;
    tipShare: number;
    grandTotal: number;
    items: { name: string; price: number; split: number }[];
}

export interface PeopleState {
    people: Person[];
    activePerson: string | null;
}

// Predefined colors for people
export const PERSON_COLORS = [
    '#8B5CF6', // Violet
    '#EC4899', // Pink
    '#3B82F6', // Blue
    '#10B981', // Emerald
    '#F59E0B', // Amber
    '#EF4444', // Red
    '#06B6D4', // Cyan
    '#84CC16', // Lime
] as const;
