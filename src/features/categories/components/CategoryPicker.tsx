'use client';

import { motion } from 'framer-motion';
import { EXPENSE_CATEGORIES, CategoryId } from '../data/categories';
import { cn } from '@/lib';

interface CategoryPickerProps {
    selected: CategoryId;
    onSelect: (id: CategoryId) => void;
}

export function CategoryPicker({ selected, onSelect }: CategoryPickerProps) {
    return (
        <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
            {EXPENSE_CATEGORIES.map((category) => (
                <motion.button
                    key={category.id}
                    type="button"
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => onSelect(category.id)}
                    className={cn(
                        'flex flex-col items-center gap-1.5 p-3 rounded-xl border transition-all duration-200',
                        selected === category.id
                            ? 'border-violet-500 bg-violet-500/10'
                            : 'border-gray-700 bg-gray-800/50 hover:border-gray-600'
                    )}
                >
                    <span className="text-2xl">{category.icon}</span>
                    <span
                        className={cn(
                            'text-xs font-medium truncate w-full text-center',
                            selected === category.id ? 'text-violet-300' : 'text-gray-400'
                        )}
                    >
                        {category.name.split(' ')[0]}
                    </span>
                </motion.button>
            ))}
        </div>
    );
}
