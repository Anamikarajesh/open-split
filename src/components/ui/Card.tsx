'use client';

import { forwardRef, HTMLAttributes } from 'react';
import { motion } from 'framer-motion';
import { cn } from '@/lib';

interface CardProps extends HTMLAttributes<HTMLDivElement> {
    variant?: 'default' | 'glass' | 'elevated';
    padding?: 'none' | 'sm' | 'md' | 'lg';
    hover?: boolean;
}

const Card = forwardRef<HTMLDivElement, CardProps>(
    (
        {
            className,
            variant = 'default',
            padding = 'md',
            hover = false,
            children,
            ...props
        },
        ref
    ) => {
        const baseStyles = 'rounded-2xl transition-all duration-300';

        const variants = {
            default: 'bg-gray-800/50 border border-gray-700/50',
            glass:
                'bg-white/5 backdrop-blur-xl border border-white/10 shadow-xl',
            elevated:
                'bg-gray-800 border border-gray-700 shadow-2xl shadow-black/20',
        };

        const paddings = {
            none: '',
            sm: 'p-3',
            md: 'p-4 md:p-6',
            lg: 'p-6 md:p-8',
        };

        const hoverStyles = hover
            ? 'hover:scale-[1.02] hover:shadow-xl hover:border-violet-500/50 cursor-pointer'
            : '';

        return (
            <div
                ref={ref}
                className={cn(
                    baseStyles,
                    variants[variant],
                    paddings[padding],
                    hoverStyles,
                    className
                )}
                {...props}
            >
                {children}
            </div>
        );
    }
);

Card.displayName = 'Card';

// Motion-enhanced card
export const MotionCard = motion.create(Card);

export { Card };
