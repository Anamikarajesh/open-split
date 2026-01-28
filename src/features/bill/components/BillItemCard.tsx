'use client';

import { motion } from 'framer-motion';
import { BillItem, Person } from '@/types';
import { cn, formatCurrency } from '@/lib';
import { usePeopleContext } from '@/context';

interface BillItemCardProps {
    item: BillItem;
    onToggleAssignment: (itemId: string, personId: string) => void;
    people: Person[];
}

export function BillItemCard({
    item,
    onToggleAssignment,
    people,
}: BillItemCardProps) {
    const { state: peopleState } = usePeopleContext();
    const activePerson = peopleState.activePerson;

    // Get assigned people info
    const assignedPeople = people.filter((p) => item.assignedTo.includes(p.id));
    const isAssigned = item.assignedTo.length > 0;
    const isAssignedToActive = activePerson
        ? item.assignedTo.includes(activePerson)
        : false;

    // Calculate split price if shared
    const splitPrice =
        isAssigned && item.assignedTo.length > 1
            ? item.price / item.assignedTo.length
            : item.price;

    const handleClick = () => {
        if (activePerson) {
            onToggleAssignment(item.id, activePerson);
        }
    };

    return (
        <motion.div
            layout
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            whileHover={{ scale: 1.01 }}
            whileTap={{ scale: 0.98 }}
            onClick={handleClick}
            className={cn(
                'relative p-4 rounded-xl cursor-pointer transition-all duration-200',
                'border',
                isAssignedToActive
                    ? 'bg-violet-500/20 border-violet-500/50'
                    : isAssigned
                        ? 'bg-gray-700/50 border-gray-600/50'
                        : 'bg-gray-800/50 border-gray-700/50 hover:border-gray-600',
                !activePerson && 'opacity-60 cursor-not-allowed'
            )}
        >
            {/* Main content */}
            <div className="flex items-center justify-between gap-4">
                <div className="flex-1 min-w-0">
                    <h4 className="font-medium text-white truncate">{item.name}</h4>
                    {item.quantity > 1 && (
                        <p className="text-sm text-gray-400">Qty: {item.quantity}</p>
                    )}
                </div>

                <div className="text-right">
                    <p className="font-semibold text-white">
                        {formatCurrency(item.price)}
                    </p>
                    {item.assignedTo.length > 1 && (
                        <p className="text-xs text-violet-400">
                            {formatCurrency(splitPrice)} each
                        </p>
                    )}
                </div>
            </div>

            {/* Assigned people avatars */}
            {assignedPeople.length > 0 && (
                <div className="mt-3 flex items-center gap-1">
                    {assignedPeople.map((person) => (
                        <motion.div
                            key={person.id}
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            exit={{ scale: 0 }}
                            className="flex items-center gap-1.5 px-2 py-1 rounded-full text-xs font-medium"
                            style={{ backgroundColor: `${person.color}30`, color: person.color }}
                        >
                            <div
                                className="w-2 h-2 rounded-full"
                                style={{ backgroundColor: person.color }}
                            />
                            {person.name}
                        </motion.div>
                    ))}
                </div>
            )}

            {/* Unassigned indicator */}
            {!isAssigned && (
                <div className="absolute top-2 right-2">
                    <span className="px-2 py-0.5 text-xs bg-amber-500/20 text-amber-400 rounded-full">
                        Unassigned
                    </span>
                </div>
            )}
        </motion.div>
    );
}
