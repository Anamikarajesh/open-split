'use client';

import { useEffect, useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { useAuth } from '@/context/AuthContext';
import { createClient } from '@/lib/supabase/client';
import { Container } from '@/components/layout';
import { Card, Spinner } from '@/components/ui';
import {
    SpendingPieChart,
    MonthlyBarChart,
    StatCard,
    ExpenseTable,
} from '@/features/analytics';
import { getCategoryById, EXPENSE_CATEGORIES } from '@/features/categories';
import { formatCurrency } from '@/lib';
import type { Expense } from '@/types/database';

export default function AnalyticsPage() {
    const { user, isLoading: authLoading } = useAuth();
    const router = useRouter();
    const supabase = createClient();

    const [expenses, setExpenses] = useState<Expense[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [totalOwed, setTotalOwed] = useState(0);
    const [totalOwing, setTotalOwing] = useState(0);

    // Redirect if not authenticated
    useEffect(() => {
        if (!authLoading && !user) {
            router.push('/login');
        }
    }, [user, authLoading, router]);

    // Fetch all user's expenses
    useEffect(() => {
        if (!user) return;

        async function fetchAnalytics() {
            // Get user's groups
            const { data: memberships } = await supabase
                .from('group_members')
                .select('group_id')
                .eq('user_id', user.id);

            if (!memberships || memberships.length === 0) {
                setIsLoading(false);
                return;
            }

            const groupIds = memberships.map((m) => m.group_id);

            // Get all expenses from user's groups
            const { data: expensesData } = await supabase
                .from('expenses')
                .select('*')
                .in('group_id', groupIds)
                .order('created_at', { ascending: false });

            if (expensesData) {
                setExpenses(expensesData);
            }

            // Get user's splits (what they owe)
            const { data: owingSplits } = await supabase
                .from('expense_splits')
                .select(`
          amount,
          is_settled,
          expenses!inner(paid_by)
        `)
                .eq('user_id', user.id)
                .eq('is_settled', false);

            if (owingSplits) {
                const owing = owingSplits
                    .filter((s: any) => s.expenses?.paid_by !== user.id)
                    .reduce((sum, s) => sum + Number(s.amount), 0);
                setTotalOwing(owing);
            }

            // Get expenses user paid for (what others owe them)
            const { data: owedExpenses } = await supabase
                .from('expenses')
                .select('id')
                .eq('paid_by', user.id);

            if (owedExpenses && owedExpenses.length > 0) {
                const expenseIds = owedExpenses.map((e) => e.id);

                const { data: owedSplits } = await supabase
                    .from('expense_splits')
                    .select('amount, user_id')
                    .in('expense_id', expenseIds)
                    .eq('is_settled', false)
                    .neq('user_id', user.id);

                if (owedSplits) {
                    const owed = owedSplits.reduce((sum, s) => sum + Number(s.amount), 0);
                    setTotalOwed(owed);
                }
            }

            setIsLoading(false);
        }

        fetchAnalytics();
    }, [user]); // eslint-disable-line

    // Calculate spending by category
    const categoryData = useMemo(() => {
        const categoryTotals = new Map<string, number>();

        expenses.forEach((expense) => {
            const catId = expense.category_id || 'other';
            const current = categoryTotals.get(catId) || 0;
            categoryTotals.set(catId, current + Number(expense.total_amount));
        });

        return Array.from(categoryTotals.entries())
            .map(([id, value]) => {
                const cat = getCategoryById(id);
                return {
                    name: cat.name,
                    value,
                    color: cat.color,
                    icon: cat.icon,
                };
            })
            .sort((a, b) => b.value - a.value);
    }, [expenses]);

    // Calculate monthly spending
    const monthlyData = useMemo(() => {
        const monthlyTotals = new Map<string, number>();

        expenses.forEach((expense) => {
            const date = new Date(expense.created_at);
            const monthKey = `${date.toLocaleString('default', { month: 'short' })} ${date.getFullYear()}`;
            const current = monthlyTotals.get(monthKey) || 0;
            monthlyTotals.set(monthKey, current + Number(expense.total_amount));
        });

        // Convert to array and sort by date
        return Array.from(monthlyTotals.entries())
            .map(([month, amount]) => ({ month, amount }))
            .slice(-6); // Last 6 months
    }, [expenses]);

    // Total spending
    const totalSpent = expenses.reduce((sum, e) => sum + Number(e.total_amount), 0);

    // Net balance
    const netBalance = totalOwed - totalOwing;

    if (authLoading || !user) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <Spinner size="lg" />
            </div>
        );
    }

    return (
        <div className="py-8 min-h-screen">
            <Container>
                {/* Header */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mb-8"
                >
                    <button
                        onClick={() => router.push('/dashboard')}
                        className="flex items-center gap-2 text-gray-400 hover:text-white mb-4 transition-colors"
                    >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                        </svg>
                        Dashboard
                    </button>
                    <h1 className="text-3xl font-bold text-white mb-2">Analytics</h1>
                    <p className="text-gray-400">Track your spending and balances</p>
                </motion.div>

                {isLoading ? (
                    <div className="flex justify-center py-20">
                        <Spinner size="lg" />
                    </div>
                ) : (
                    <>
                        {/* Stats Row */}
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.1 }}
                            className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8"
                        >
                            <StatCard
                                icon="💸"
                                title="Total Spent"
                                value={formatCurrency(totalSpent)}
                                subtitle="All time"
                            />
                            <StatCard
                                icon="📊"
                                title="Expenses"
                                value={expenses.length.toString()}
                                subtitle="Transactions"
                            />
                            <StatCard
                                icon="💰"
                                title="You're Owed"
                                value={formatCurrency(totalOwed)}
                                variant="success"
                            />
                            <StatCard
                                icon="💳"
                                title="You Owe"
                                value={formatCurrency(totalOwing)}
                                variant="danger"
                            />
                        </motion.div>

                        {/* Net Balance Banner */}
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.15 }}
                            className={`mb-8 p-6 rounded-2xl border ${netBalance >= 0
                                    ? 'bg-green-500/10 border-green-500/30'
                                    : 'bg-red-500/10 border-red-500/30'
                                }`}
                        >
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm text-gray-400 mb-1">Net Balance</p>
                                    <p className={`text-3xl font-bold ${netBalance >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                                        {netBalance >= 0 ? '+' : ''}{formatCurrency(netBalance)}
                                    </p>
                                </div>
                                <div className="text-5xl">
                                    {netBalance >= 0 ? '🎉' : '😅'}
                                </div>
                            </div>
                            <p className="text-sm text-gray-400 mt-2">
                                {netBalance >= 0
                                    ? "You're in the green! Others owe you money."
                                    : 'Time to settle up! You owe others money.'}
                            </p>
                        </motion.div>

                        {/* Charts Grid */}
                        <div className="grid lg:grid-cols-2 gap-6 mb-8">
                            {/* Pie Chart */}
                            <motion.div
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.2 }}
                            >
                                <Card variant="glass" padding="md">
                                    <h3 className="text-lg font-semibold text-white mb-4">
                                        Spending by Category
                                    </h3>
                                    <div className="relative">
                                        <SpendingPieChart data={categoryData} total={totalSpent} />
                                    </div>
                                </Card>
                            </motion.div>

                            {/* Bar Chart */}
                            <motion.div
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.25 }}
                            >
                                <Card variant="glass" padding="md">
                                    <h3 className="text-lg font-semibold text-white mb-4">
                                        Monthly Spending
                                    </h3>
                                    <MonthlyBarChart data={monthlyData} />
                                </Card>
                            </motion.div>
                        </div>

                        {/* Expense Table */}
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.3 }}
                        >
                            <Card variant="glass" padding="md">
                                <h3 className="text-lg font-semibold text-white mb-4">
                                    Expense History
                                </h3>
                                <ExpenseTable expenses={expenses} />
                            </Card>
                        </motion.div>
                    </>
                )}
            </Container>
        </div>
    );
}
