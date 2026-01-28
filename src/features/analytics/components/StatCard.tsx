'use client';

import { motion } from 'framer-motion';
import { cn } from '@/lib';

interface StatCardProps {
    title: string;
    value: string;
    subtitle?: string;
    icon: string;
    trend?: 'up' | 'down' | 'neutral';
    trendValue?: string;
    variant?: 'default' | 'success' | 'danger';
}

export function StatCard({
    title,
    value,
    subtitle,
    icon,
    trend,
    trendValue,
    variant = 'default',
}: StatCardProps) {
    const variantColors = {
        default: 'text-white',
        success: 'text-green-400',
        danger: 'text-red-400',
    };

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            whileHover={{ scale: 1.02 }}
            className="p-6 rounded-2xl bg-gray-800/50 border border-gray-700/50 backdrop-blur-sm"
        >
            <div className="flex items-start justify-between mb-3">
                <span className="text-3xl">{icon}</span>
                {trend && trendValue && (
                    <div
                        className={cn(
                            'flex items-center gap-1 text-sm px-2 py-0.5 rounded-full',
                            trend === 'up' && 'bg-green-500/10 text-green-400',
                            trend === 'down' && 'bg-red-500/10 text-red-400',
                            trend === 'neutral' && 'bg-gray-500/10 text-gray-400'
                        )}
                    >
                        {trend === 'up' && '↑'}
                        {trend === 'down' && '↓'}
                        {trendValue}
                    </div>
                )}
            </div>
            <p className="text-sm text-gray-400 mb-1">{title}</p>
            <p className={cn('text-2xl font-bold', variantColors[variant])}>{value}</p>
            {subtitle && (
                <p className="text-xs text-gray-500 mt-1">{subtitle}</p>
            )}
        </motion.div>
    );
}
