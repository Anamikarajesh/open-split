'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import Image from 'next/image';
import { useAuth } from '@/context/AuthContext';
import { createClient } from '@/lib/supabase/client';
import { Container } from '@/components/layout';
import { Card, Button, Input, Spinner } from '@/components/ui';

// User profile pictures from resources/user_pics
const AVATARS = [
    { key: 'walter-white', name: 'Walter White', image: '/resources/user_pics/walter-white.jpeg' },
    { key: 'scrooge', name: 'Scrooge McDuck', image: '/resources/user_pics/Scrooge_McDuck.jpg' },
    { key: 'soprano', name: 'Tony Soprano', image: '/resources/user_pics/soparano-user-pic.jpeg' },
];

export default function ProfilePage() {
    const { user, profile, isLoading: authLoading, signOut } = useAuth();
    const router = useRouter();

    const [displayName, setDisplayName] = useState('');
    const [avatarKey, setAvatarKey] = useState('walter-white');
    const [upiId, setUpiId] = useState('');
    const [isSaving, setIsSaving] = useState(false);
    const [saveMessage, setSaveMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

    // Redirect if not authenticated
    useEffect(() => {
        if (!authLoading && !user) {
            router.push('/login');
        }
    }, [user, authLoading, router]);

    // Load profile data
    useEffect(() => {
        if (profile) {
            setDisplayName(profile.display_name || '');
            setAvatarKey(profile.avatar_key || 'walter-white');
        }
    }, [profile]);

    // Save profile
    const handleSave = async () => {
        if (!user) return;

        setIsSaving(true);
        setSaveMessage(null);

        const supabase = createClient();
        const { error } = await supabase
            .from('profiles')
            .update({
                display_name: displayName.trim() || null,
                avatar_key: avatarKey,
            })
            .eq('id', user.id);

        if (error) {
            console.error('Error updating profile:', error);
            setSaveMessage({ type: 'error', text: 'Failed to save profile' });
        } else {
            setSaveMessage({ type: 'success', text: 'Profile saved successfully!' });
            setTimeout(() => setSaveMessage(null), 3000);
        }

        setIsSaving(false);
    };

    // Get avatar image URL
    const getAvatarImage = (key: string) => {
        const avatar = AVATARS.find(a => a.key === key);
        return avatar?.image || AVATARS[0].image;
    };

    if (authLoading || !user) {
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
                    {/* Header */}
                    <div className="flex items-center justify-between mb-8">
                        <div>
                            <h1 className="text-3xl font-bold text-white mb-2">Your Profile</h1>
                            <p className="text-gray-400">Manage your account settings</p>
                        </div>
                        <Button
                            variant="secondary"
                            onClick={() => router.push('/dashboard')}
                        >
                            ← Back to Dashboard
                        </Button>
                    </div>

                    {/* Current Avatar Preview */}
                    <div className="flex justify-center mb-8">
                        <div className="relative">
                            <div className="w-32 h-32 rounded-full overflow-hidden border-4 border-violet-500 shadow-lg shadow-violet-500/25">
                                <Image
                                    src={getAvatarImage(avatarKey)}
                                    alt="Your avatar"
                                    width={128}
                                    height={128}
                                    className="w-full h-full object-cover"
                                />
                            </div>
                            <div className="absolute -bottom-2 -right-2 w-10 h-10 rounded-full bg-violet-600 flex items-center justify-center text-white text-lg">
                                ✏️
                            </div>
                        </div>
                    </div>

                    {/* Save Message */}
                    {saveMessage && (
                        <motion.div
                            initial={{ opacity: 0, y: -10 }}
                            animate={{ opacity: 1, y: 0 }}
                            className={`mb-6 p-4 rounded-xl ${saveMessage.type === 'success'
                                    ? 'bg-green-500/10 border border-green-500/30 text-green-400'
                                    : 'bg-red-500/10 border border-red-500/30 text-red-400'
                                }`}
                        >
                            {saveMessage.text}
                        </motion.div>
                    )}

                    {/* Profile Info */}
                    <div className="space-y-6">
                        {/* Email (read-only) */}
                        <Card variant="glass" padding="md">
                            <label className="block text-sm font-medium text-gray-300 mb-2">
                                Email
                            </label>
                            <div className="px-4 py-3 bg-gray-800/50 border border-gray-700 rounded-xl text-gray-400">
                                {user.email}
                            </div>
                            <p className="text-xs text-gray-500 mt-2">
                                Connected via Google • Cannot be changed
                            </p>
                        </Card>

                        {/* Display Name */}
                        <Card variant="glass" padding="md">
                            <Input
                                label="Display Name"
                                placeholder="Your name"
                                value={displayName}
                                onChange={(e) => setDisplayName(e.target.value)}
                            />
                            <p className="text-xs text-gray-500 mt-2">
                                This is how others will see you
                            </p>
                        </Card>

                        {/* Avatar Selection */}
                        <Card variant="glass" padding="md">
                            <label className="block text-sm font-medium text-gray-300 mb-4">
                                Choose Your Avatar
                            </label>
                            <div className="grid grid-cols-3 gap-4">
                                {AVATARS.map((avatar) => (
                                    <motion.button
                                        key={avatar.key}
                                        whileHover={{ scale: 1.05 }}
                                        whileTap={{ scale: 0.95 }}
                                        onClick={() => setAvatarKey(avatar.key)}
                                        className={`relative p-2 rounded-xl border-2 transition-all ${avatarKey === avatar.key
                                                ? 'border-violet-500 bg-violet-500/10'
                                                : 'border-gray-700 bg-gray-800/50 hover:border-gray-600'
                                            }`}
                                    >
                                        <div className="w-full aspect-square rounded-full overflow-hidden">
                                            <Image
                                                src={avatar.image}
                                                alt={avatar.name}
                                                width={100}
                                                height={100}
                                                className="w-full h-full object-cover"
                                            />
                                        </div>
                                        <p className="text-sm text-gray-400 mt-2 text-center truncate">
                                            {avatar.name}
                                        </p>
                                        {avatarKey === avatar.key && (
                                            <div className="absolute top-1 right-1 w-6 h-6 rounded-full bg-violet-500 flex items-center justify-center">
                                                <span className="text-white text-xs">✓</span>
                                            </div>
                                        )}
                                    </motion.button>
                                ))}
                            </div>
                        </Card>

                        {/* UPI ID (for payments) */}
                        <Card variant="glass" padding="md">
                            <Input
                                label="UPI ID (optional)"
                                placeholder="yourname@upi"
                                value={upiId}
                                onChange={(e) => setUpiId(e.target.value)}
                            />
                            <p className="text-xs text-gray-500 mt-2">
                                Share with friends for easy payments
                            </p>
                        </Card>

                        {/* Save Button */}
                        <Button
                            onClick={handleSave}
                            isLoading={isSaving}
                            className="w-full"
                            size="lg"
                        >
                            Save Changes
                        </Button>

                        {/* Danger Zone */}
                        <Card variant="glass" padding="md" className="border-red-500/20">
                            <h3 className="text-lg font-semibold text-white mb-4">Account</h3>
                            <Button
                                variant="secondary"
                                onClick={signOut}
                                className="text-red-400 border-red-500/30 hover:bg-red-500/10"
                            >
                                Sign Out
                            </Button>
                        </Card>
                    </div>
                </motion.div>
            </Container>
        </div>
    );
}
