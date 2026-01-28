'use client';

import { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '@/context/AuthContext';
import { createClient } from '@/lib/supabase/client';
import { Container } from '@/components/layout';
import { Card, Button, Spinner, Modal } from '@/components/ui';
import { ChatBox } from '@/features/chat';
import type { Group, Profile, Expense } from '@/types/database';
import { formatCurrency } from '@/lib';

interface GroupPageProps {
    params: Promise<{ id: string }>;
}

export default function GroupPage({ params }: GroupPageProps) {
    const { user, profile } = useAuth();
    const router = useRouter();

    const [groupId, setGroupId] = useState<string | null>(null);
    const [group, setGroup] = useState<Group | null>(null);
    const [members, setMembers] = useState<Profile[]>([]);
    const [expenses, setExpenses] = useState<Expense[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [showInviteModal, setShowInviteModal] = useState(false);
    const [copied, setCopied] = useState(false);

    // Get group ID from params
    useEffect(() => {
        params.then((p) => setGroupId(p.id));
    }, [params]);

    // Fetch group data
    useEffect(() => {
        if (!groupId || !user?.id) return;

        const supabase = createClient();

        async function fetchGroupData() {
            // Fetch group
            const { data: groupData, error: groupError } = await supabase
                .from('groups')
                .select('*')
                .eq('id', groupId)
                .single();

            if (groupError || !groupData) {
                router.push('/dashboard');
                return;
            }
            setGroup(groupData);

            // Fetch members
            const { data: membersData } = await supabase
                .from('group_members')
                .select(`
          user_id,
          profiles (*)
        `)
                .eq('group_id', groupId);

            if (membersData) {
                const memberProfiles = membersData
                    .map((m: any) => m.profiles)
                    .filter(Boolean) as Profile[];
                setMembers(memberProfiles);
            }

            // Fetch expenses
            const { data: expensesData } = await supabase
                .from('expenses')
                .select('*')
                .eq('group_id', groupId)
                .order('created_at', { ascending: false });

            if (expensesData) {
                setExpenses(expensesData);
            }

            setIsLoading(false);
        }

        fetchGroupData();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [groupId, user?.id]);

    // Copy invite link
    const copyInviteLink = useCallback(() => {
        if (!group) return;
        const link = `${window.location.origin}/join/${group.invite_code}`;
        navigator.clipboard.writeText(link);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    }, [group]);

    // Calculate total expenses
    const totalExpenses = expenses.reduce((sum, e) => sum + Number(e.total_amount), 0);

    if (isLoading || !group) {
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
                    {/* Back button */}
                    <button
                        onClick={() => router.push('/dashboard')}
                        className="flex items-center gap-2 text-gray-400 hover:text-white mb-4 transition-colors"
                    >
                        <svg
                            className="w-5 h-5"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                        >
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M15 19l-7-7 7-7"
                            />
                        </svg>
                        Dashboard
                    </button>

                    <div className="flex items-start justify-between">
                        <div>
                            <h1 className="text-3xl font-bold text-white mb-1">{group.name}</h1>
                            {group.description && (
                                <p className="text-gray-400">{group.description}</p>
                            )}
                        </div>
                        <Button variant="secondary" onClick={() => setShowInviteModal(true)}>
                            <svg
                                className="w-4 h-4 mr-2"
                                fill="none"
                                stroke="currentColor"
                                viewBox="0 0 24 24"
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={2}
                                    d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z"
                                />
                            </svg>
                            Invite
                        </Button>
                    </div>
                </motion.div>

                {/* Stats Row */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                    className="grid grid-cols-3 gap-4 mb-8"
                >
                    <Card variant="glass" padding="md" className="text-center">
                        <p className="text-2xl font-bold text-white">{members.length}</p>
                        <p className="text-sm text-gray-400">Members</p>
                    </Card>
                    <Card variant="glass" padding="md" className="text-center">
                        <p className="text-2xl font-bold text-white">{expenses.length}</p>
                        <p className="text-sm text-gray-400">Expenses</p>
                    </Card>
                    <Card variant="glass" padding="md" className="text-center">
                        <p className="text-2xl font-bold text-violet-400">
                            {formatCurrency(totalExpenses)}
                        </p>
                        <p className="text-sm text-gray-400">Total</p>
                    </Card>
                </motion.div>

                {/* Main Grid */}
                <div className="grid lg:grid-cols-3 gap-6">
                    {/* Expenses Column */}
                    <div className="lg:col-span-2">
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.2 }}
                        >
                            <Card variant="glass" padding="md">
                                <div className="flex items-center justify-between mb-4">
                                    <h2 className="text-xl font-semibold text-white">Expenses</h2>
                                    <Button size="sm" onClick={() => router.push(`/groups/${groupId}/add-expense`)}>
                                        + Add Expense
                                    </Button>
                                </div>

                                {expenses.length === 0 ? (
                                    <div className="text-center py-12">
                                        <div className="text-4xl mb-4">💸</div>
                                        <p className="text-gray-400">No expenses yet</p>
                                        <p className="text-sm text-gray-500">Add your first expense to get started</p>
                                    </div>
                                ) : (
                                    <div className="space-y-3">
                                        {expenses.map((expense) => (
                                            <motion.div
                                                key={expense.id}
                                                initial={{ opacity: 0, x: -20 }}
                                                animate={{ opacity: 1, x: 0 }}
                                                className="p-4 rounded-xl bg-gray-800/50 border border-gray-700/50 hover:border-gray-600/50 transition-colors cursor-pointer"
                                            >
                                                <div className="flex items-center justify-between">
                                                    <div>
                                                        <h4 className="font-medium text-white">{expense.title}</h4>
                                                        <p className="text-sm text-gray-400">
                                                            {new Date(expense.created_at).toLocaleDateString()}
                                                        </p>
                                                    </div>
                                                    <p className="text-lg font-semibold text-violet-400">
                                                        {formatCurrency(Number(expense.total_amount))}
                                                    </p>
                                                </div>
                                            </motion.div>
                                        ))}
                                    </div>
                                )}
                            </Card>
                        </motion.div>
                    </div>

                    {/* Members & Chat Column */}
                    <div className="space-y-6">
                        {/* Members */}
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.3 }}
                        >
                            <Card variant="glass" padding="md">
                                <h3 className="text-lg font-semibold text-white mb-4">Members</h3>
                                <div className="space-y-3">
                                    {members.map((member) => (
                                        <div
                                            key={member.id}
                                            className="flex items-center gap-3"
                                        >
                                            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center text-white text-sm font-semibold">
                                                {member.display_name?.charAt(0)?.toUpperCase() || 'U'}
                                            </div>
                                            <div>
                                                <p className="text-white text-sm font-medium">
                                                    {member.display_name || member.email}
                                                    {member.id === user?.id && (
                                                        <span className="text-gray-500 ml-1">(you)</span>
                                                    )}
                                                </p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </Card>
                        </motion.div>

                        {/* Balances Preview */}
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.4 }}
                        >
                            <Card variant="glass" padding="md">
                                <h3 className="text-lg font-semibold text-white mb-4">Your Balance</h3>
                                <div className="text-center py-4">
                                    <p className="text-3xl font-bold text-green-400">₹0.00</p>
                                    <p className="text-sm text-gray-400 mt-1">All settled up! 🎉</p>
                                </div>
                                <Button
                                    variant="secondary"
                                    className="w-full mt-4"
                                    onClick={() => router.push(`/groups/${groupId}/settle-up`)}
                                >
                                    💰 Settle Up
                                </Button>
                            </Card>
                        </motion.div>

                        {/* Group Chat */}
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.5 }}
                        >
                            <ChatBox groupId={groupId || ''} members={members} />
                        </motion.div>
                    </div>
                </div>
            </Container>

            {/* Invite Modal */}
            <Modal
                isOpen={showInviteModal}
                onClose={() => setShowInviteModal(false)}
                title="Invite Friends"
            >
                <p className="text-gray-400 mb-4">
                    Share this link with friends to invite them to the group:
                </p>
                <div className="flex gap-2">
                    <input
                        type="text"
                        readOnly
                        value={`${typeof window !== 'undefined' ? window.location.origin : ''}/join/${group.invite_code}`}
                        className="flex-1 px-4 py-2 bg-gray-800 border border-gray-700 rounded-xl text-white text-sm"
                    />
                    <Button onClick={copyInviteLink}>
                        {copied ? '✓ Copied!' : 'Copy'}
                    </Button>
                </div>
                <div className="mt-4 p-4 bg-violet-500/10 border border-violet-500/20 rounded-xl">
                    <p className="text-sm text-violet-300">
                        💡 Friends will need to sign in with Google to join
                    </p>
                </div>
            </Modal>
        </div>
    );
}
