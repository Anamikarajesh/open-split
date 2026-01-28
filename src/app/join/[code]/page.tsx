'use client';

import { useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { motion } from 'framer-motion';
import { useAuth } from '@/context/AuthContext';
import { createClient } from '@/lib/supabase/client';
import { Container } from '@/components/layout';
import { Spinner } from '@/components/ui';

interface JoinPageProps {
    params: Promise<{ code: string }>;
}

export default function JoinPage({ params }: JoinPageProps) {
    const { user, isLoading: authLoading, signInWithGoogle } = useAuth();
    const router = useRouter();
    const [groupName, setGroupName] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [isJoining, setIsJoining] = useState(false);
    const [code, setCode] = useState<string | null>(null);
    const supabase = createClient();

    // Get code from params
    useEffect(() => {
        params.then((p) => setCode(p.code));
    }, [params]);

    // Fetch group info
    useEffect(() => {
        if (!code) return;

        async function fetchGroup() {
            const { data, error } = await supabase
                .from('groups')
                .select('name')
                .eq('invite_code', code)
                .single();

            if (error || !data) {
                setError('Invalid invite link. This group may not exist.');
            } else {
                setGroupName(data.name);
            }
        }

        fetchGroup();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [code]);

    // If user is logged in, auto-join
    useEffect(() => {
        if (!user || !code || !groupName || isJoining) return;

        async function joinGroup() {
            setIsJoining(true);

            // Get group ID
            const { data: group, error: groupError } = await supabase
                .from('groups')
                .select('id')
                .eq('invite_code', code)
                .single();

            if (groupError || !group) {
                setError('Failed to join group');
                setIsJoining(false);
                return;
            }

            // Check if already a member
            const { data: existing } = await supabase
                .from('group_members')
                .select('*')
                .eq('group_id', group.id)
                .eq('user_id', user.id)
                .single();

            if (existing) {
                // Already a member, just redirect
                router.push(`/groups/${group.id}`);
                return;
            }

            // Join the group
            const { error: joinError } = await supabase
                .from('group_members')
                .insert({ group_id: group.id, user_id: user.id });

            if (joinError) {
                setError('Failed to join group');
                setIsJoining(false);
                return;
            }

            // Success! Redirect to group
            router.push(`/groups/${group.id}`);
        }

        joinGroup();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [user, code, groupName, isJoining]);

    // If not logged in, show login prompt
    const handleLogin = () => {
        signInWithGoogle(`/join/${code}`);
    };

    // Loading state
    if (authLoading || !code) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <Spinner size="lg" />
            </div>
        );
    }

    // Error state
    if (error) {
        return (
            <div className="min-h-screen flex items-center justify-center py-12">
                <Container size="sm">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="text-center"
                    >
                        <div className="w-16 h-16 mx-auto mb-6 rounded-full bg-red-500/20 flex items-center justify-center">
                            <span className="text-3xl">❌</span>
                        </div>
                        <h1 className="text-2xl font-bold text-white mb-2">
                            Invalid Invite
                        </h1>
                        <p className="text-gray-400 mb-6">{error}</p>
                        <button
                            onClick={() => router.push('/')}
                            className="text-violet-400 hover:text-violet-300"
                        >
                            Go to Home
                        </button>
                    </motion.div>
                </Container>
            </div>
        );
    }

    // Joining state
    if (user && isJoining) {
        return (
            <div className="min-h-screen flex items-center justify-center py-12">
                <Container size="sm">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="text-center"
                    >
                        <Spinner size="lg" className="mx-auto mb-4" />
                        <h1 className="text-2xl font-bold text-white mb-2">
                            Joining {groupName}...
                        </h1>
                        <p className="text-gray-400">Please wait</p>
                    </motion.div>
                </Container>
            </div>
        );
    }

    // Not logged in - show login prompt
    return (
        <div className="min-h-screen flex items-center justify-center py-12">
            <Container size="sm">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-center"
                >
                    <div className="w-16 h-16 mx-auto mb-6 rounded-2xl bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center shadow-lg shadow-violet-500/25">
                        <span className="text-white font-bold text-2xl">$</span>
                    </div>

                    <h1 className="text-2xl font-bold text-white mb-2">
                        You're Invited!
                    </h1>
                    <p className="text-gray-400 mb-6">
                        Join <span className="text-violet-400 font-semibold">{groupName || 'this group'}</span> to start splitting bills
                    </p>

                    <button
                        onClick={handleLogin}
                        className="w-full max-w-xs mx-auto flex items-center justify-center gap-3 px-6 py-3 bg-gradient-to-r from-violet-600 to-purple-600 text-white font-medium rounded-xl hover:from-violet-700 hover:to-purple-700 transition-all shadow-lg shadow-violet-500/25"
                    >
                        {/* Google Icon */}
                        <svg className="w-5 h-5" viewBox="0 0 24 24">
                            <path
                                fill="currentColor"
                                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                            />
                            <path
                                fill="currentColor"
                                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                            />
                            <path
                                fill="currentColor"
                                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                            />
                            <path
                                fill="currentColor"
                                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                            />
                        </svg>
                        Sign in with Google
                    </button>

                    <p className="text-xs text-gray-500 mt-4">
                        You'll be automatically added after signing in
                    </p>
                </motion.div>
            </Container>
        </div>
    );
}
