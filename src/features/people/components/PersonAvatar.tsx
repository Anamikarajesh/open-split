'use client';

import { motion } from 'framer-motion';
import { Person } from '@/types';
import { cn } from '@/lib';

interface PersonAvatarProps {
    person: Person;
    isActive?: boolean;
    size?: 'sm' | 'md' | 'lg';
    onClick?: () => void;
    showRemove?: boolean;
    onRemove?: () => void;
}

export function PersonAvatar({
    person,
    isActive = false,
    size = 'md',
    onClick,
    showRemove = false,
    onRemove,
}: PersonAvatarProps) {
    const sizes = {
        sm: 'w-8 h-8 text-xs',
        md: 'w-10 h-10 text-sm',
        lg: 'w-12 h-12 text-base',
    };

    const initials = person.name
        .split(' ')
        .map((n) => n[0])
        .join('')
        .slice(0, 2)
        .toUpperCase();

    return (
        <motion.div
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="relative group"
        >
            <button
                onClick={onClick}
                className={cn(
                    'rounded-full flex items-center justify-center font-semibold transition-all duration-200',
                    sizes[size],
                    onClick && 'cursor-pointer',
                    isActive && 'ring-2 ring-offset-2 ring-offset-gray-900'
                )}
                style={{
                    backgroundColor: person.color,
                    ringColor: isActive ? person.color : undefined,
                }}
            >
                <span className="text-white">{initials}</span>
            </button>

            {/* Remove button */}
            {showRemove && onRemove && (
                <button
                    onClick={(e) => {
                        e.stopPropagation();
                        onRemove();
                    }}
                    className="absolute -top-1 -right-1 w-5 h-5 bg-gray-900 border border-gray-700 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                >
                    <svg
                        className="w-3 h-3 text-gray-400 hover:text-red-400"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                    >
                        <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M6 18L18 6M6 6l12 12"
                        />
                    </svg>
                </button>
            )}
        </motion.div>
    );
}
