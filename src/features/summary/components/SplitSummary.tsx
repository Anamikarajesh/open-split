'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { BillItem, Person } from '@/types';
import { calculateSplit, getSplitSummary } from '@/services';
import { formatCurrency } from '@/lib';
import { Card } from '@/components/ui';
import { PersonBreakdown } from './PersonBreakdown';

interface SplitSummaryProps {
    items: BillItem[];
    people: Person[];
    tax: number;
    tip: number;
}

export function SplitSummary({ items, people, tax, tip }: SplitSummaryProps) {
    const summary = getSplitSummary(items, tax, tip);
    const personTotals = calculateSplit(items, tax, tip, people);

    return (
        <div className="space-y-4">
            {/* Bill Summary Card */}
            <Card variant="glass" padding="md">
                <h3 className="text-lg font-semibold text-white mb-4">Bill Summary</h3>

                <div className="space-y-2 text-sm">
                    <div className="flex justify-between text-gray-300">
                        <span>Subtotal</span>
                        <span>{formatCurrency(summary.subtotal)}</span>
                    </div>
                    <div className="flex justify-between text-gray-300">
                        <span>Tax</span>
                        <span>{formatCurrency(summary.tax)}</span>
                    </div>
                    <div className="flex justify-between text-gray-300">
                        <span>Tip</span>
                        <span>{formatCurrency(summary.tip)}</span>
                    </div>
                    <div className="pt-2 mt-2 border-t border-gray-700/50 flex justify-between font-semibold text-white">
                        <span>Total</span>
                        <motion.span
                            key={summary.total}
                            initial={{ scale: 1.1, color: '#8B5CF6' }}
                            animate={{ scale: 1, color: '#ffffff' }}
                        >
                            {formatCurrency(summary.total)}
                        </motion.span>
                    </div>
                </div>

                {/* Progress indicator */}
                {summary.itemCount > 0 && (
                    <div className="mt-4">
                        <div className="flex justify-between text-xs text-gray-400 mb-1">
                            <span>Items assigned</span>
                            <span>
                                {summary.assignedCount} / {summary.itemCount}
                            </span>
                        </div>
                        <div className="h-2 bg-gray-700 rounded-full overflow-hidden">
                            <motion.div
                                initial={{ width: 0 }}
                                animate={{
                                    width: `${(summary.assignedCount / summary.itemCount) * 100}%`,
                                }}
                                className="h-full bg-gradient-to-r from-violet-500 to-purple-500"
                            />
                        </div>
                        {summary.unassignedTotal > 0 && (
                            <p className="text-xs text-amber-400 mt-1">
                                {formatCurrency(summary.unassignedTotal)} unassigned
                            </p>
                        )}
                    </div>
                )}
            </Card>

            {/* Per Person Breakdown */}
            {people.length > 0 && (
                <Card variant="glass" padding="md">
                    <h3 className="text-lg font-semibold text-white mb-4">
                        Split Breakdown
                    </h3>
                    <div className="space-y-3">
                        <AnimatePresence mode="popLayout">
                            {personTotals.map((pt) => {
                                const person = people.find((p) => p.id === pt.personId);
                                return (
                                    <PersonBreakdown
                                        key={pt.personId}
                                        breakdown={pt}
                                        color={person?.color || '#8B5CF6'}
                                    />
                                );
                            })}
                        </AnimatePresence>
                    </div>
                </Card>
            )}
        </div>
    );
}
