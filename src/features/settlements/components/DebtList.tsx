'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { formatCurrency } from '@/lib';
import type { SimplifiedDebt } from '../utils/debtSimplification';

interface DebtListProps {
    debts: SimplifiedDebt[];
    currentUserId: string;
    onSettle: (debt: SimplifiedDebt) => void;
    onRemind: (debt: SimplifiedDebt) => void;
}

export function DebtList({ debts, currentUserId, onSettle, onRemind }: DebtListProps) {
    if (debts.length === 0) {
        return (
            <div className="text-center py-12">
                <span className="text-5xl mb-4 block">🎉</span>
                <h3 className="text-xl font-semibold text-white mb-2">All Settled!</h3>
                <p className="text-gray-400">No outstanding debts in this group</p>
            </div>
        );
    }

    // Separate into what user owes and what others owe user
    const userOwes = debts.filter((d) => d.from === currentUserId);
    const owedToUser = debts.filter((d) => d.to === currentUserId);
    const otherDebts = debts.filter((d) => d.from !== currentUserId && d.to !== currentUserId);

    return (
        <div className="space-y-6">
            {/* What user owes */}
            {userOwes.length > 0 && (
                <div>
                    <h4 className="text-sm font-medium text-red-400 mb-3 flex items-center gap-2">
                        <span>💳</span> You Owe
                    </h4>
                    <div className="space-y-2">
                        <AnimatePresence>
                            {userOwes.map((debt, index) => (
                                <motion.div
                                    key={`${debt.from}-${debt.to}`}
                                    initial={{ opacity: 0, x: -20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    exit={{ opacity: 0, x: 20 }}
                                    transition={{ delay: index * 0.05 }}
                                    className="flex items-center justify-between p-4 rounded-xl bg-red-500/10 border border-red-500/20"
                                >
                                    <div className="flex items-center gap-3">
                                        <div className="w-10 h-10 rounded-full bg-red-500/20 flex items-center justify-center text-red-400 font-semibold">
                                            {debt.toName?.charAt(0)?.toUpperCase() || 'U'}
                                        </div>
                                        <div>
                                            <p className="text-white font-medium">{debt.toName || 'User'}</p>
                                            <p className="text-sm text-gray-400">Settle up!</p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <span className="text-lg font-bold text-red-400">
                                            -{formatCurrency(debt.amount)}
                                        </span>
                                        <button
                                            onClick={() => onSettle(debt)}
                                            className="px-4 py-2 bg-red-500 hover:bg-red-600 text-white text-sm font-medium rounded-lg transition-colors"
                                        >
                                            Pay
                                        </button>
                                    </div>
                                </motion.div>
                            ))}
                        </AnimatePresence>
                    </div>
                </div>
            )}

            {/* What others owe user */}
            {owedToUser.length > 0 && (
                <div>
                    <h4 className="text-sm font-medium text-green-400 mb-3 flex items-center gap-2">
                        <span>💰</span> Owed to You
                    </h4>
                    <div className="space-y-2">
                        <AnimatePresence>
                            {owedToUser.map((debt, index) => (
                                <motion.div
                                    key={`${debt.from}-${debt.to}`}
                                    initial={{ opacity: 0, x: -20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    exit={{ opacity: 0, x: 20 }}
                                    transition={{ delay: index * 0.05 }}
                                    className="flex items-center justify-between p-4 rounded-xl bg-green-500/10 border border-green-500/20"
                                >
                                    <div className="flex items-center gap-3">
                                        <div className="w-10 h-10 rounded-full bg-green-500/20 flex items-center justify-center text-green-400 font-semibold">
                                            {debt.fromName?.charAt(0)?.toUpperCase() || 'U'}
                                        </div>
                                        <div>
                                            <p className="text-white font-medium">{debt.fromName || 'User'}</p>
                                            <p className="text-sm text-gray-400">Owes you</p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <span className="text-lg font-bold text-green-400">
                                            +{formatCurrency(debt.amount)}
                                        </span>
                                        <button
                                            onClick={() => onRemind(debt)}
                                            className="px-4 py-2 bg-gray-700 hover:bg-gray-600 text-white text-sm font-medium rounded-lg transition-colors"
                                        >
                                            Remind
                                        </button>
                                        <button
                                            onClick={() => onSettle(debt)}
                                            className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white text-sm font-medium rounded-lg transition-colors"
                                        >
                                            Received
                                        </button>
                                    </div>
                                </motion.div>
                            ))}
                        </AnimatePresence>
                    </div>
                </div>
            )}

            {/* Other group debts */}
            {otherDebts.length > 0 && (
                <div>
                    <h4 className="text-sm font-medium text-gray-400 mb-3 flex items-center gap-2">
                        <span>👥</span> Other Settlements
                    </h4>
                    <div className="space-y-2">
                        {otherDebts.map((debt) => (
                            <div
                                key={`${debt.from}-${debt.to}`}
                                className="flex items-center justify-between p-4 rounded-xl bg-gray-800/50 border border-gray-700/50"
                            >
                                <div className="flex items-center gap-2 text-sm">
                                    <span className="text-gray-400">{debt.fromName}</span>
                                    <span className="text-gray-600">→</span>
                                    <span className="text-gray-400">{debt.toName}</span>
                                </div>
                                <span className="text-gray-400 font-medium">
                                    {formatCurrency(debt.amount)}
                                </span>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}
