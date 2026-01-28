'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { useAuth } from '@/context/AuthContext';
import { createClient } from '@/lib/supabase/client';
import { Container } from '@/components/layout';
import { Card, Button, Input } from '@/components/ui';

export default function CreateGroupPage() {
    const { user } = useAuth();
    const router = useRouter();
    const supabase = createClient();
    const [name, setName] = useState('');
    const [description, setDescription] = useState('');
    const [isCreating, setIsCreating] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!name.trim() || !user) return;

        setIsCreating(true);
        setError(null);

        try {
            // Create group
            const { data: group, error: createError } = await supabase
                .from('groups')
                .insert({
                    name: name.trim(),
                    description: description.trim() || null,
                    created_by: user.id,
                })
                .select()
                .single();

            if (createError) throw createError;

            // Add creator as member
            const { error: memberError } = await supabase
                .from('group_members')
                .insert({
                    group_id: group.id,
                    user_id: user.id,
                });

            if (memberError) throw memberError;

            // Redirect to group page
            router.push(`/groups/${group.id}`);
        } catch (err: any) {
            setError(err.message || 'Failed to create group');
            setIsCreating(false);
        }
    };

    return (
        <div className="py-8 min-h-screen">
            <Container size="sm">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                >
                    {/* Back button */}
                    <button
                        onClick={() => router.back()}
                        className="flex items-center gap-2 text-gray-400 hover:text-white mb-6 transition-colors"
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
                        Back
                    </button>

                    <h1 className="text-3xl font-bold text-white mb-2">
                        Create New Group
                    </h1>
                    <p className="text-gray-400 mb-8">
                        Start a new group to split expenses with friends
                    </p>

                    <Card variant="glass">
                        <form onSubmit={handleSubmit} className="space-y-6">
                            <Input
                                label="Group Name"
                                placeholder="e.g., Goa Trip 2026"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                required
                            />

                            <div>
                                <label className="block text-sm font-medium text-gray-300 mb-1.5">
                                    Description (optional)
                                </label>
                                <textarea
                                    value={description}
                                    onChange={(e) => setDescription(e.target.value)}
                                    placeholder="What's this group for?"
                                    rows={3}
                                    className="w-full px-4 py-2.5 bg-gray-800/50 border border-gray-700 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent transition-all duration-200 resize-none"
                                />
                            </div>

                            {error && (
                                <motion.div
                                    initial={{ opacity: 0, y: -10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    className="p-4 bg-red-500/10 border border-red-500/30 rounded-xl text-red-400 text-sm"
                                >
                                    {error}
                                </motion.div>
                            )}

                            <Button
                                type="submit"
                                isLoading={isCreating}
                                className="w-full"
                                size="lg"
                            >
                                Create Group
                            </Button>
                        </form>
                    </Card>

                    {/* Fun quote */}
                    <motion.p
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.5 }}
                        className="mt-8 text-sm text-gray-500 italic text-center"
                    >
                        "Money can't buy happiness, but it can buy pizza. Close enough." 🍕
                    </motion.p>
                </motion.div>
            </Container>
        </div>
    );
}
