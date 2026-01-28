'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { BillItem, Person } from '@/types';
import { BillItemCard } from './BillItemCard';
import { Card } from '@/components/ui';

interface BillItemListProps {
    items: BillItem[];
    people: Person[];
    onToggleAssignment: (itemId: string, personId: string) => void;
}

export function BillItemList({
    items,
    people,
    onToggleAssignment,
}: BillItemListProps) {
    if (items.length === 0) {
        return (
            <Card variant="glass" className="text-center py-12">
                <div className="text-gray-400">
                    <svg
                        className="w-12 h-12 mx-auto mb-4 opacity-50"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                    >
                        <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={1.5}
                            d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                        />
                    </svg>
                    <p className="text-lg font-medium">No items yet</p>
                    <p className="text-sm mt-1">Upload a receipt to get started</p>
                </div>
            </Card>
        );
    }

    return (
        <div className="space-y-3">
            <AnimatePresence mode="popLayout">
                {items.map((item) => (
                    <BillItemCard
                        key={item.id}
                        item={item}
                        people={people}
                        onToggleAssignment={onToggleAssignment}
                    />
                ))}
            </AnimatePresence>
        </div>
    );
}
