'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '@/context/AuthContext';
import { createClient } from '@/lib/supabase/client';
import { Container } from '@/components/layout';
import { Card, Button, Input, Spinner } from '@/components/ui';
import { CategoryPicker, CategoryId, EXPENSE_CATEGORIES } from '@/features/categories';
import type { Profile } from '@/types/database';
import { formatCurrency } from '@/lib';

interface AddExpensePageProps {
    params: Promise<{ id: string }>;
}

interface LineItem {
    id: string;
    name: string;
    price: string;
    quantity: number;
}

export default function AddExpensePage({ params }: AddExpensePageProps) {
    const { user } = useAuth();
    const router = useRouter();

    const [groupId, setGroupId] = useState<string | null>(null);
    const [groupName, setGroupName] = useState<string>('');
    const [members, setMembers] = useState<Profile[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);

    // Form state
    const [title, setTitle] = useState('');
    const [category, setCategory] = useState<CategoryId>('food');
    const [items, setItems] = useState<LineItem[]>([
        { id: crypto.randomUUID(), name: '', price: '', quantity: 1 }
    ]);
    const [splitWith, setSplitWith] = useState<string[]>([]);
    const [receiptFile, setReceiptFile] = useState<File | null>(null);

    // Get group ID from params
    useEffect(() => {
        params.then((p) => setGroupId(p.id));
    }, [params]);

    // Fetch group data
    useEffect(() => {
        if (!groupId || !user) return;

        const supabase = createClient();

        async function fetchData() {
            // Fetch group
            const { data: group } = await supabase
                .from('groups')
                .select('name')
                .eq('id', groupId)
                .single();

            if (group) setGroupName(group.name);

            // Fetch members
            const { data: membersData } = await supabase
                .from('group_members')
                .select(`profiles (*)`)
                .eq('group_id', groupId);

            if (membersData) {
                const memberList = membersData
                    .map((m: any) => m.profiles)
                    .filter(Boolean) as Profile[];
                setMembers(memberList);
                // Default: split with everyone
                setSplitWith(memberList.map((m) => m.id));
            }

            setIsLoading(false);
        }

        fetchData();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [groupId, user]);

    // Add new line item
    const addItem = () => {
        setItems([...items, { id: crypto.randomUUID(), name: '', price: '', quantity: 1 }]);
    };

    // Remove line item
    const removeItem = (id: string) => {
        if (items.length > 1) {
            setItems(items.filter((item) => item.id !== id));
        }
    };

    // Update line item
    const updateItem = (id: string, field: keyof LineItem, value: string | number) => {
        setItems(items.map((item) =>
            item.id === id ? { ...item, [field]: value } : item
        ));
    };

    // Calculate total
    const total = items.reduce((sum, item) => {
        const price = parseFloat(item.price) || 0;
        return sum + price * item.quantity;
    }, 0);

    // Toggle member for splitting
    const toggleMember = (memberId: string) => {
        if (splitWith.includes(memberId)) {
            setSplitWith(splitWith.filter((id) => id !== memberId));
        } else {
            setSplitWith([...splitWith, memberId]);
        }
    };

    // Handle submit
    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!groupId || !user || total === 0 || splitWith.length === 0) return;

        setIsSubmitting(true);
        setError(null);

        try {
            // Upload receipt if provided
            let receiptUrl = null;
            if (receiptFile) {
                const fileName = `${Date.now()}-${receiptFile.name}`;
                const { data: uploadData, error: uploadError } = await supabase.storage
                    .from('receipts')
                    .upload(fileName, receiptFile);

                if (!uploadError && uploadData) {
                    const { data: { publicUrl } } = supabase.storage
                        .from('receipts')
                        .getPublicUrl(fileName);
                    receiptUrl = publicUrl;
                }
            }

            // Create expense
            const { data: expense, error: expenseError } = await supabase
                .from('expenses')
                .insert({
                    group_id: groupId,
                    title: title || `${EXPENSE_CATEGORIES.find(c => c.id === category)?.name || 'Expense'}`,
                    category_id: category,
                    total_amount: total,
                    paid_by: user.id,
                    receipt_url: receiptUrl,
                })
                .select()
                .single();

            if (expenseError) throw expenseError;

            // Create expense items
            const validItems = items.filter((item) => item.name && parseFloat(item.price) > 0);
            if (validItems.length > 0) {
                const { error: itemsError } = await supabase
                    .from('expense_items')
                    .insert(
                        validItems.map((item) => ({
                            expense_id: expense.id,
                            name: item.name,
                            price: parseFloat(item.price),
                            quantity: item.quantity,
                        }))
                    );

                if (itemsError) throw itemsError;
            }

            // Create splits (equal split among selected members)
            const splitAmount = total / splitWith.length;
            const { error: splitsError } = await supabase
                .from('expense_splits')
                .insert(
                    splitWith.map((userId) => ({
                        expense_id: expense.id,
                        user_id: userId,
                        amount: splitAmount,
                        is_settled: userId === user.id, // Payer's share is auto-settled
                    }))
                );

            if (splitsError) throw splitsError;

            // Success!
            router.push(`/groups/${groupId}`);
        } catch (err: any) {
            setError(err.message || 'Failed to create expense');
            setIsSubmitting(false);
        }
    };

    if (isLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <Spinner size="lg" />
            </div>
        );
    }

    return (
        <div className="py-8 min-h-screen">
            <Container size="md">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                >
                    {/* Back button */}
                    <button
                        onClick={() => router.back()}
                        className="flex items-center gap-2 text-gray-400 hover:text-white mb-6 transition-colors"
                    >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                        </svg>
                        Back to {groupName}
                    </button>

                    <h1 className="text-3xl font-bold text-white mb-2">Add Expense</h1>
                    <p className="text-gray-400 mb-8">Record a new expense for the group</p>

                    <form onSubmit={handleSubmit} className="space-y-6">
                        {/* Title */}
                        <Card variant="glass" padding="md">
                            <Input
                                label="Title (optional)"
                                placeholder="e.g., Dinner at Olive Garden"
                                value={title}
                                onChange={(e) => setTitle(e.target.value)}
                            />
                        </Card>

                        {/* Category */}
                        <Card variant="glass" padding="md">
                            <label className="block text-sm font-medium text-gray-300 mb-3">
                                Category
                            </label>
                            <CategoryPicker selected={category} onSelect={setCategory} />
                        </Card>

                        {/* Line Items */}
                        <Card variant="glass" padding="md">
                            <label className="block text-sm font-medium text-gray-300 mb-3">
                                Items
                            </label>
                            <div className="space-y-3">
                                <AnimatePresence>
                                    {items.map((item, index) => (
                                        <motion.div
                                            key={item.id}
                                            initial={{ opacity: 0, x: -20 }}
                                            animate={{ opacity: 1, x: 0 }}
                                            exit={{ opacity: 0, x: 20 }}
                                            className="flex gap-3 items-start"
                                        >
                                            <div className="flex-1">
                                                <input
                                                    type="text"
                                                    placeholder="Item name"
                                                    value={item.name}
                                                    onChange={(e) => updateItem(item.id, 'name', e.target.value)}
                                                    className="w-full px-4 py-2.5 bg-gray-800/50 border border-gray-700 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent"
                                                />
                                            </div>
                                            <div className="w-28">
                                                <input
                                                    type="number"
                                                    step="0.01"
                                                    placeholder="₹ Price"
                                                    value={item.price}
                                                    onChange={(e) => updateItem(item.id, 'price', e.target.value)}
                                                    className="w-full px-4 py-2.5 bg-gray-800/50 border border-gray-700 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent"
                                                />
                                            </div>
                                            {items.length > 1 && (
                                                <button
                                                    type="button"
                                                    onClick={() => removeItem(item.id)}
                                                    className="p-2.5 text-gray-400 hover:text-red-400 transition-colors"
                                                >
                                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                                    </svg>
                                                </button>
                                            )}
                                        </motion.div>
                                    ))}
                                </AnimatePresence>
                                <button
                                    type="button"
                                    onClick={addItem}
                                    className="w-full py-2 border-2 border-dashed border-gray-700 rounded-xl text-gray-400 hover:border-violet-500 hover:text-violet-400 transition-colors"
                                >
                                    + Add Item
                                </button>
                            </div>

                            {/* Total */}
                            <div className="mt-4 pt-4 border-t border-gray-700/50 flex justify-between items-center">
                                <span className="text-gray-400">Total</span>
                                <span className="text-2xl font-bold text-violet-400">
                                    {formatCurrency(total)}
                                </span>
                            </div>
                        </Card>

                        {/* Split With */}
                        <Card variant="glass" padding="md">
                            <label className="block text-sm font-medium text-gray-300 mb-3">
                                Split with
                            </label>
                            <div className="flex flex-wrap gap-2">
                                {members.map((member) => (
                                    <button
                                        key={member.id}
                                        type="button"
                                        onClick={() => toggleMember(member.id)}
                                        className={`flex items-center gap-2 px-3 py-2 rounded-xl border transition-all ${splitWith.includes(member.id)
                                            ? 'border-violet-500 bg-violet-500/10 text-white'
                                            : 'border-gray-700 bg-gray-800/50 text-gray-400'
                                            }`}
                                    >
                                        <div className="w-6 h-6 rounded-full bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center text-white text-xs font-semibold">
                                            {member.display_name?.charAt(0)?.toUpperCase() || 'U'}
                                        </div>
                                        {member.display_name || member.email}
                                        {member.id === user?.id && <span className="text-gray-500">(you)</span>}
                                    </button>
                                ))}
                            </div>
                            {splitWith.length > 0 && (
                                <p className="text-sm text-gray-500 mt-2">
                                    Each person pays: {formatCurrency(total / splitWith.length)}
                                </p>
                            )}
                        </Card>

                        {/* Receipt Upload */}
                        <Card variant="glass" padding="md">
                            <label className="block text-sm font-medium text-gray-300 mb-3">
                                Receipt (optional)
                            </label>
                            <input
                                type="file"
                                accept="image/*"
                                onChange={(e) => setReceiptFile(e.target.files?.[0] || null)}
                                className="w-full text-gray-400 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:bg-violet-500/20 file:text-violet-300 hover:file:bg-violet-500/30 file:cursor-pointer"
                            />
                            {receiptFile && (
                                <p className="text-sm text-gray-500 mt-2">
                                    📎 {receiptFile.name}
                                </p>
                            )}
                        </Card>

                        {/* Error */}
                        {error && (
                            <motion.div
                                initial={{ opacity: 0, y: -10 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="p-4 bg-red-500/10 border border-red-500/30 rounded-xl text-red-400 text-sm"
                            >
                                {error}
                            </motion.div>
                        )}

                        {/* Submit */}
                        <Button
                            type="submit"
                            isLoading={isSubmitting}
                            disabled={total === 0 || splitWith.length === 0}
                            className="w-full"
                            size="lg"
                        >
                            Add Expense
                        </Button>
                    </form>
                </motion.div>
            </Container>
        </div>
    );
}
