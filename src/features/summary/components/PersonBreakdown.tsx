'use client';

import { motion } from 'framer-motion';
import { PersonTotal } from '@/types';
import { formatCurrency } from '@/lib';
import { Card } from '@/components/ui';

interface PersonBreakdownProps {
    breakdown: PersonTotal;
    color: string;
}

export function PersonBreakdown({ breakdown, color }: PersonBreakdownProps) {
    return (
        <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="p-4 rounded-xl border border-gray-700/50 bg-gray-800/30"
        >
            {/* Header */}
            <div className="flex items-center gap-3 mb-3">
                <div
                    className="w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold"
                    style={{ backgroundColor: color }}
                >
                    {breakdown.personName.charAt(0).toUpperCase()}
                </div>
                <div>
                    <h4 className="font-medium text-white">{breakdown.personName}</h4>
                    <p className="text-xs text-gray-400">
                        {breakdown.items.length} item{breakdown.items.length !== 1 ? 's' : ''}
                    </p>
                </div>
                <div className="ml-auto text-right">
                    <motion.p
                        key={breakdown.grandTotal}
                        initial={{ scale: 1.1 }}
                        animate={{ scale: 1 }}
                        className="text-lg font-bold"
                        style={{ color }}
                    >
                        {formatCurrency(breakdown.grandTotal)}
                    </motion.p>
                </div>
            </div>

            {/* Items list */}
            {breakdown.items.length > 0 && (
                <div className="space-y-1 text-sm">
                    {breakdown.items.map((item, index) => (
                        <div key={index} className="flex justify-between text-gray-400">
                            <span className="truncate">
                                {item.name}
                                {item.split > 1 && (
                                    <span className="text-gray-500"> (÷{item.split})</span>
                                )}
                            </span>
                            <span>{formatCurrency(item.price / item.split)}</span>
                        </div>
                    ))}

                    {/* Tax and Tip */}
                    {(breakdown.taxShare > 0 || breakdown.tipShare > 0) && (
                        <div className="pt-2 mt-2 border-t border-gray-700/50">
                            {breakdown.taxShare > 0 && (
                                <div className="flex justify-between text-gray-400">
                                    <span>Tax</span>
                                    <span>{formatCurrency(breakdown.taxShare)}</span>
                                </div>
                            )}
                            {breakdown.tipShare > 0 && (
                                <div className="flex justify-between text-gray-400">
                                    <span>Tip</span>
                                    <span>{formatCurrency(breakdown.tipShare)}</span>
                                </div>
                            )}
                        </div>
                    )}
                </div>
            )}

            {breakdown.items.length === 0 && (
                <p className="text-sm text-gray-500 italic">No items assigned</p>
            )}
        </motion.div>
    );
}
