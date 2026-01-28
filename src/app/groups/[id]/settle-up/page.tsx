'use client';

import { useEffect, useState, useMemo, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { useAuth } from '@/context/AuthContext';
import { createClient } from '@/lib/supabase/client';
import { Container } from '@/components/layout';
import { Card, Spinner } from '@/components/ui';
import {
    DebtList,
    SettleUpModal,
    RemindModal,
    simplifyDebts,
    calculateRawBalances,
    getUserBalanceSummary,
} from '@/features/settlements';
import type { SimplifiedDebt } from '@/features/settlements';
import { useMemeToast } from '@/features/memes';
import { formatCurrency } from '@/lib';
import type { Expense, Profile } from '@/types/database';

interface SettleUpPageProps {
    params: Promise<{ id: string }>;
}

export default function SettleUpPage({ params }: SettleUpPageProps) {
    const { user } = useAuth();
    const router = useRouter();
    const { showToast } = useMemeToast();

    const [groupId, setGroupId] = useState<string | null>(null);
    const [groupName, setGroupName] = useState('');
    const [members, setMembers] = useState<Profile[]>([]);
    const [expenses, setExpenses] = useState<Expense[]>([]);
    const [splits, setSplits] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    // Modal states
    const [settleDebt, setSettleDebt] = useState<SimplifiedDebt | null>(null);
    const [remindDebt, setRemindDebt] = useState<SimplifiedDebt | null>(null);
    const [isReceiving, setIsReceiving] = useState(false);

    // Get group ID
    useEffect(() => {
        params.then((p) => setGroupId(p.id));
    }, [params]);

    // Fetch data
    useEffect(() => {
        if (!groupId || !user) return;

        const supabase = createClient();

        async function fetchData() {
            // Get group
            const { data: group } = await supabase
                .from('groups')
                .select('name')
                .eq('id', groupId)
                .single();
            if (group) setGroupName(group.name);

            // Get members with profiles
            const { data: membersData } = await supabase
                .from('group_members')
                .select('profiles (*)')
                .eq('group_id', groupId);

            if (membersData) {
                const memberProfiles = membersData
                    .map((m: any) => m.profiles)
                    .filter(Boolean) as Profile[];
                setMembers(memberProfiles);
            }

            // Get expenses
            const { data: expensesData } = await supabase
                .from('expenses')
                .select('*')
                .eq('group_id', groupId);
            if (expensesData) setExpenses(expensesData);

            // Get all splits
            if (expensesData && expensesData.length > 0) {
                const expenseIds = expensesData.map((e) => e.id);
                const { data: splitsData } = await supabase
                    .from('expense_splits')
                    .select('*')
                    .in('expense_id', expenseIds);
                if (splitsData) setSplits(splitsData);
            }

            setIsLoading(false);
        }

        fetchData();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [groupId, user]);

    // Calculate simplified debts
    const simplifiedDebts = useMemo(() => {
        if (expenses.length === 0 || splits.length === 0) return [];

        const rawBalances = calculateRawBalances(expenses, splits);
        const simplified = simplifyDebts(rawBalances);

        // Add names to debts
        return simplified.map((debt) => ({
            ...debt,
            fromName: members.find((m) => m.id === debt.from)?.display_name || 'Unknown',
            toName: members.find((m) => m.id === debt.to)?.display_name || 'Unknown',
        }));
    }, [expenses, splits, members]);

    // User balance summary
    const userBalance = useMemo(() => {
        if (!user) return { totalOwed: 0, totalOwing: 0, netBalance: 0 };
        return getUserBalanceSummary(user.id, simplifiedDebts);
    }, [user, simplifiedDebts]);

    // Handle settle
    const handleSettle = useCallback((debt: SimplifiedDebt) => {
        setIsReceiving(debt.to === user?.id);
        setSettleDebt(debt);
    }, [user]);

    // Handle remind
    const handleRemind = useCallback((debt: SimplifiedDebt) => {
        setRemindDebt(debt);
        showToast('remind');
    }, [showToast]);

    // Confirm settlement
    const confirmSettle = async (proofFile?: File) => {
        if (!settleDebt || !groupId || !user) return;

        // Upload proof if provided
        let proofUrl = null;
        if (proofFile) {
            const fileName = `${Date.now()}-${proofFile.name}`;
            const { data: uploadData } = await supabase.storage
                .from('payment-proofs')
                .upload(fileName, proofFile);

            if (uploadData) {
                const { data: { publicUrl } } = supabase.storage
                    .from('payment-proofs')
                    .getPublicUrl(fileName);
                proofUrl = publicUrl;
            }
        }

        // Create settlement record
        await supabase.from('settlements').insert({
            group_id: groupId,
            from_user: settleDebt.from,
            to_user: settleDebt.to,
            amount: settleDebt.amount,
            proof_url: proofUrl,
        });

        // Mark relevant splits as settled
        // Find all unsettled splits from this debtor to this creditor
        const relevantSplits = splits.filter((split) => {
            const expense = expenses.find((e) => e.id === split.expense_id);
            return (
                expense?.paid_by === settleDebt.to &&
                split.user_id === settleDebt.from &&
                !split.is_settled
            );
        });

        if (relevantSplits.length > 0) {
            await supabase
                .from('expense_splits')
                .update({ is_settled: true })
                .in('id', relevantSplits.map((s) => s.id));
        }

        // Show success toast
        showToast('settle');

        // Refresh data
        const { data: newSplits } = await supabase
            .from('expense_splits')
            .select('*')
            .in('expense_id', expenses.map((e) => e.id));
        if (newSplits) setSplits(newSplits);

        setSettleDebt(null);
    };

    if (isLoading || !user) {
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
                        onClick={() => router.push(`/groups/${groupId}`)}
                        className="flex items-center gap-2 text-gray-400 hover:text-white mb-4 transition-colors"
                    >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                        </svg>
                        {groupName}
                    </button>

                    <h1 className="text-3xl font-bold text-white mb-2">Settle Up</h1>
                    <p className="text-gray-400">View and settle outstanding balances</p>
                </motion.div>

                {/* Your Balance */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                    className="mb-8"
                >
                    <Card
                        variant="glass"
                        className={`border-2 ${userBalance.netBalance >= 0
                            ? 'border-green-500/30 bg-green-500/5'
                            : 'border-red-500/30 bg-red-500/5'
                            }`}
                    >
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-gray-400 mb-1">Your Net Balance</p>
                                <p className={`text-4xl font-bold ${userBalance.netBalance >= 0 ? 'text-green-400' : 'text-red-400'
                                    }`}>
                                    {userBalance.netBalance >= 0 ? '+' : ''}{formatCurrency(userBalance.netBalance)}
                                </p>
                            </div>
                            <div className="text-right">
                                <p className="text-sm">
                                    <span className="text-gray-400">Owed to you: </span>
                                    <span className="text-green-400">{formatCurrency(userBalance.totalOwed)}</span>
                                </p>
                                <p className="text-sm">
                                    <span className="text-gray-400">You owe: </span>
                                    <span className="text-red-400">{formatCurrency(userBalance.totalOwing)}</span>
                                </p>
                            </div>
                        </div>
                    </Card>
                </motion.div>

                {/* Debt List */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                >
                    <Card variant="glass" padding="md">
                        <h3 className="text-lg font-semibold text-white mb-4">
                            Simplified Balances
                        </h3>
                        <p className="text-sm text-gray-500 mb-4">
                            💡 Debts simplified to minimize transactions
                        </p>
                        <DebtList
                            debts={simplifiedDebts}
                            currentUserId={user.id}
                            onSettle={handleSettle}
                            onRemind={handleRemind}
                        />
                    </Card>
                </motion.div>
            </Container>

            {/* Modals */}
            <SettleUpModal
                isOpen={!!settleDebt}
                onClose={() => setSettleDebt(null)}
                debt={settleDebt}
                isReceiving={isReceiving}
                onConfirm={confirmSettle}
            />

            <RemindModal
                isOpen={!!remindDebt}
                onClose={() => setRemindDebt(null)}
                debt={remindDebt}
            />
        </div>
    );
}
