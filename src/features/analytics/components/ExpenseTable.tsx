'use client';

import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { formatCurrency } from '@/lib';
import { getCategoryById } from '@/features/categories';
import type { Expense } from '@/types/database';

interface ExpenseTableProps {
    expenses: Expense[];
    onExpenseClick?: (expense: Expense) => void;
}

type SortKey = 'created_at' | 'total_amount' | 'title';
type SortOrder = 'asc' | 'desc';

export function ExpenseTable({ expenses, onExpenseClick }: ExpenseTableProps) {
    const [sortKey, setSortKey] = useState<SortKey>('created_at');
    const [sortOrder, setSortOrder] = useState<SortOrder>('desc');
    const [filterCategory, setFilterCategory] = useState<string | null>(null);

    // Get unique categories
    const categories = useMemo(() => {
        const uniqueCategories = new Set(expenses.map((e) => e.category_id));
        return Array.from(uniqueCategories);
    }, [expenses]);

    // Sort and filter expenses
    const filteredExpenses = useMemo(() => {
        let result = [...expenses];

        // Filter by category
        if (filterCategory) {
            result = result.filter((e) => e.category_id === filterCategory);
        }

        // Sort
        result.sort((a, b) => {
            let comparison = 0;
            switch (sortKey) {
                case 'created_at':
                    comparison = new Date(a.created_at).getTime() - new Date(b.created_at).getTime();
                    break;
                case 'total_amount':
                    comparison = Number(a.total_amount) - Number(b.total_amount);
                    break;
                case 'title':
                    comparison = a.title.localeCompare(b.title);
                    break;
            }
            return sortOrder === 'asc' ? comparison : -comparison;
        });

        return result;
    }, [expenses, sortKey, sortOrder, filterCategory]);

    const toggleSort = (key: SortKey) => {
        if (sortKey === key) {
            setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
        } else {
            setSortKey(key);
            setSortOrder('desc');
        }
    };

    const SortIcon = ({ active, order }: { active: boolean; order: SortOrder }) => (
        <span className={`ml-1 ${active ? 'text-violet-400' : 'text-gray-600'}`}>
            {active && order === 'asc' ? '↑' : '↓'}
        </span>
    );

    if (expenses.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center py-12 text-gray-500">
                <span className="text-4xl mb-2">📋</span>
                <p>No expenses recorded yet</p>
            </div>
        );
    }

    return (
        <div>
            {/* Filters */}
            <div className="flex flex-wrap items-center gap-2 mb-4">
                <span className="text-sm text-gray-400">Filter:</span>
                <button
                    onClick={() => setFilterCategory(null)}
                    className={`px-3 py-1.5 rounded-lg text-sm transition-colors ${!filterCategory
                            ? 'bg-violet-500/20 text-violet-300 border border-violet-500/30'
                            : 'bg-gray-800 text-gray-400 hover:bg-gray-700'
                        }`}
                >
                    All
                </button>
                {categories.map((catId) => {
                    const cat = getCategoryById(catId);
                    return (
                        <button
                            key={catId}
                            onClick={() => setFilterCategory(catId)}
                            className={`px-3 py-1.5 rounded-lg text-sm transition-colors flex items-center gap-1 ${filterCategory === catId
                                    ? 'bg-violet-500/20 text-violet-300 border border-violet-500/30'
                                    : 'bg-gray-800 text-gray-400 hover:bg-gray-700'
                                }`}
                        >
                            <span>{cat.icon}</span>
                            {cat.name.split(' ')[0]}
                        </button>
                    );
                })}
            </div>

            {/* Table */}
            <div className="overflow-x-auto">
                <table className="w-full">
                    <thead>
                        <tr className="border-b border-gray-700">
                            <th className="text-left py-3 px-4 text-sm font-medium text-gray-400">
                                Category
                            </th>
                            <th
                                className="text-left py-3 px-4 text-sm font-medium text-gray-400 cursor-pointer hover:text-white transition-colors"
                                onClick={() => toggleSort('title')}
                            >
                                Title
                                <SortIcon active={sortKey === 'title'} order={sortOrder} />
                            </th>
                            <th
                                className="text-right py-3 px-4 text-sm font-medium text-gray-400 cursor-pointer hover:text-white transition-colors"
                                onClick={() => toggleSort('total_amount')}
                            >
                                Amount
                                <SortIcon active={sortKey === 'total_amount'} order={sortOrder} />
                            </th>
                            <th
                                className="text-right py-3 px-4 text-sm font-medium text-gray-400 cursor-pointer hover:text-white transition-colors"
                                onClick={() => toggleSort('created_at')}
                            >
                                Date
                                <SortIcon active={sortKey === 'created_at'} order={sortOrder} />
                            </th>
                        </tr>
                    </thead>
                    <tbody>
                        <AnimatePresence>
                            {filteredExpenses.map((expense, index) => {
                                const category = getCategoryById(expense.category_id);
                                return (
                                    <motion.tr
                                        key={expense.id}
                                        initial={{ opacity: 0, y: 10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0, y: -10 }}
                                        transition={{ delay: index * 0.02 }}
                                        onClick={() => onExpenseClick?.(expense)}
                                        className="border-b border-gray-800 hover:bg-gray-800/50 transition-colors cursor-pointer"
                                    >
                                        <td className="py-3 px-4">
                                            <span
                                                className="inline-flex items-center gap-2 px-2.5 py-1 rounded-lg text-sm"
                                                style={{ backgroundColor: `${category.color}20`, color: category.color }}
                                            >
                                                {category.icon} {category.name.split(' ')[0]}
                                            </span>
                                        </td>
                                        <td className="py-3 px-4 text-white font-medium">
                                            {expense.title}
                                        </td>
                                        <td className="py-3 px-4 text-right text-violet-400 font-semibold">
                                            {formatCurrency(Number(expense.total_amount))}
                                        </td>
                                        <td className="py-3 px-4 text-right text-gray-400 text-sm">
                                            {new Date(expense.created_at).toLocaleDateString('en-IN', {
                                                day: 'numeric',
                                                month: 'short',
                                                year: 'numeric',
                                            })}
                                        </td>
                                    </motion.tr>
                                );
                            })}
                        </AnimatePresence>
                    </tbody>
                </table>
            </div>

            {/* Summary */}
            <div className="mt-4 pt-4 border-t border-gray-700 flex justify-between items-center text-sm">
                <span className="text-gray-400">
                    Showing {filteredExpenses.length} of {expenses.length} expenses
                </span>
                <span className="text-white font-semibold">
                    Total: {formatCurrency(filteredExpenses.reduce((sum, e) => sum + Number(e.total_amount), 0))}
                </span>
            </div>
        </div>
    );
}
