'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { useAuth } from '@/context/AuthContext';
import { createClient } from '@/lib/supabase/client';
import { Container, Header } from '@/components/layout';
import { Card, Button, Spinner } from '@/components/ui';
import type { Group } from '@/types/database';

// Avatar mapping
const AVATAR_IMAGES: Record<string, string> = {
    'walter-white': '/resources/user_pics/walter-white.jpeg',
    'scrooge': '/resources/user_pics/Scrooge_McDuck.jpg',
    'soprano': '/resources/user_pics/soparano-user-pic.jpeg',
};

interface GroupWithBalance extends Group {
    memberCount?: number;
    balance?: number;
}

export default function DashboardPage() {
    const { user, profile, isLoading: authLoading, signOut } = useAuth();
    const router = useRouter();
    const [groups, setGroups] = useState<GroupWithBalance[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    // Redirect to login if not authenticated
    useEffect(() => {
        if (!authLoading && !user) {
            router.push('/login');
        }
    }, [user, authLoading, router]);

    // Fetch user's groups
    useEffect(() => {
        if (!user?.id) return;

        const supabase = createClient();
        async function fetchGroups() {
            const { data, error } = await supabase
                .from('group_members')
                .select(`
          group_id,
          groups (
            id,
            name,
            description,
            invite_code,
            created_at
          )
        `)
                .eq('user_id', user.id);

            if (!error && data) {
                const groupList = data
                    .map((gm: any) => gm.groups)
                    .filter(Boolean) as GroupWithBalance[];
                setGroups(groupList);
            }
            setIsLoading(false);
        }

        fetchGroups();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [user?.id]);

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
                    className="flex items-center justify-between mb-8"
                >
                    <div>
                        <h1 className="text-3xl font-bold text-white">
                            Welcome, {profile?.display_name || 'Friend'}! 👋
                        </h1>
                        <p className="text-gray-400">Manage your split groups</p>
                    </div>
                    <div className="flex items-center gap-4">
                        <Link href="/analytics">
                            <Button variant="secondary" size="sm">
                                📊 Analytics
                            </Button>
                        </Link>
                        <Link href="/profile">
                            <div className="w-10 h-10 rounded-full overflow-hidden border-2 border-violet-500 cursor-pointer hover:scale-105 transition-transform">
                                <Image
                                    src={AVATAR_IMAGES[profile?.avatar_key || 'walter-white'] || AVATAR_IMAGES['walter-white']}
                                    alt="Profile"
                                    width={40}
                                    height={40}
                                    className="w-full h-full object-cover"
                                />
                            </div>
                        </Link>
                        <Button variant="ghost" size="sm" onClick={signOut}>
                            Sign Out
                        </Button>
                    </div>
                </motion.div>

                {/* Quick Actions */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                    className="mb-8"
                >
                    <Link href="/groups/new">
                        <Button size="lg" className="shadow-lg shadow-violet-500/25">
                            <svg
                                className="w-5 h-5 mr-2"
                                fill="none"
                                stroke="currentColor"
                                viewBox="0 0 24 24"
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={2}
                                    d="M12 4v16m8-8H4"
                                />
                            </svg>
                            Create New Group
                        </Button>
                    </Link>
                </motion.div>

                {/* Groups Grid */}
                {isLoading ? (
                    <div className="flex justify-center py-12">
                        <Spinner size="lg" />
                    </div>
                ) : groups.length === 0 ? (
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2 }}
                    >
                        <Card variant="glass" className="text-center py-16">
                            <div className="text-6xl mb-4">💸</div>
                            <h2 className="text-xl font-semibold text-white mb-2">
                                No groups yet
                            </h2>
                            <p className="text-gray-400 mb-6">
                                Create a group to start splitting bills with friends!
                            </p>
                            <Link href="/groups/new">
                                <Button>Create Your First Group</Button>
                            </Link>
                        </Card>
                    </motion.div>
                ) : (
                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {groups.map((group, index) => (
                            <motion.div
                                key={group.id}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.1 * index }}
                            >
                                <Link href={`/groups/${group.id}`}>
                                    <Card
                                        variant="glass"
                                        hover
                                        className="h-full cursor-pointer"
                                    >
                                        <div className="flex items-start justify-between mb-4">
                                            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-violet-500/20 to-purple-500/20 flex items-center justify-center">
                                                <span className="text-2xl">👥</span>
                                            </div>
                                        </div>
                                        <h3 className="text-lg font-semibold text-white mb-1">
                                            {group.name}
                                        </h3>
                                        {group.description && (
                                            <p className="text-sm text-gray-400 line-clamp-2">
                                                {group.description}
                                            </p>
                                        )}
                                        <div className="mt-4 pt-4 border-t border-gray-700/50 flex items-center justify-between text-sm">
                                            <span className="text-gray-500">
                                                Created{' '}
                                                {new Date(group.created_at).toLocaleDateString()}
                                            </span>
                                            <span className="text-violet-400">View →</span>
                                        </div>
                                    </Card>
                                </Link>
                            </motion.div>
                        ))}
                    </div>
                )}
            </Container>
        </div>
    );
}
