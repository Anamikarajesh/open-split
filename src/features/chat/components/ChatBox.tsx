'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { AnimatePresence } from 'framer-motion';
import { useAuth } from '@/context/AuthContext';
import { createClient } from '@/lib/supabase/client';
import { Card, Spinner } from '@/components/ui';
import { ChatMessage } from './ChatMessage';
import { GifPicker } from './GifPicker';
import type { Profile } from '@/types/database';

interface Message {
    id: string;
    content: string;
    gif_url?: string | null;
    user_id: string;
    created_at: string;
    user?: {
        display_name?: string;
        avatar_url?: string;
    };
}

interface ChatBoxProps {
    groupId: string;
    members: Profile[];
}

export function ChatBox({ groupId, members }: ChatBoxProps) {
    const { user } = useAuth();
    const messagesEndRef = useRef<HTMLDivElement>(null);

    const [messages, setMessages] = useState<Message[]>([]);
    const [newMessage, setNewMessage] = useState('');
    const [isLoading, setIsLoading] = useState(true);
    const [showGifPicker, setShowGifPicker] = useState(false);
    const [isSending, setIsSending] = useState(false);
    const [error, setError] = useState<string | null>(null);

    // Scroll to bottom
    const scrollToBottom = useCallback(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, []);

    // Fetch initial messages
    useEffect(() => {
        if (!groupId) return;

        const supabase = createClient();

        async function fetchMessages() {
            const { data, error: fetchError } = await supabase
                .from('messages')
                .select('*')
                .eq('group_id', groupId)
                .order('created_at', { ascending: true })
                .limit(100);

            if (fetchError) {
                console.error('Error fetching messages:', fetchError);
                setError('Failed to load messages');
            } else if (data) {
                const messagesWithUsers = data.map((msg) => {
                    const member = members.find((m) => m.id === msg.user_id);
                    return {
                        ...msg,
                        user: member ? { display_name: member.display_name || undefined } : undefined,
                    };
                });
                setMessages(messagesWithUsers);
            }
            setIsLoading(false);
        }

        fetchMessages();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [groupId, members]);

    // Real-time subscription
    useEffect(() => {
        if (!groupId) return;

        const supabase = createClient();
        const channel = supabase
            .channel(`chat-${groupId}`)
            .on(
                'postgres_changes',
                {
                    event: 'INSERT',
                    schema: 'public',
                    table: 'messages',
                    filter: `group_id=eq.${groupId}`,
                },
                (payload) => {
                    const newMsg = payload.new as Message;
                    const member = members.find((m) => m.id === newMsg.user_id);
                    setMessages((prev) => [
                        ...prev,
                        {
                            ...newMsg,
                            user: member ? { display_name: member.display_name || undefined } : undefined,
                        },
                    ]);
                    scrollToBottom();
                }
            )
            .subscribe();

        return () => {
            supabase.removeChannel(channel);
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [groupId, members, scrollToBottom]);

    // Scroll to bottom when messages change
    useEffect(() => {
        scrollToBottom();
    }, [messages, scrollToBottom]);

    // Send message
    const sendMessage = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newMessage.trim() || !user || isSending) return;

        setIsSending(true);
        setError(null);

        const supabase = createClient();
        const { error: sendError } = await supabase.from('messages').insert({
            group_id: groupId,
            user_id: user.id,
            content: newMessage.trim(),
        });

        if (sendError) {
            console.error('Error sending message:', sendError);
            setError('Failed to send message');
        } else {
            setNewMessage('');
        }
        setIsSending(false);
    };

    // Send GIF
    const sendGif = async (gifUrl: string) => {
        if (!user || isSending) return;

        setIsSending(true);
        setError(null);

        const supabase = createClient();
        const { error: sendError } = await supabase.from('messages').insert({
            group_id: groupId,
            user_id: user.id,
            content: '',
            gif_url: gifUrl,
        });

        if (sendError) {
            console.error('Error sending GIF:', sendError);
            setError('Failed to send GIF');
        }

        setShowGifPicker(false);
        setIsSending(false);
    };

    return (
        <Card variant="glass" padding="none" className="flex flex-col h-96">
            {/* Header */}
            <div className="px-4 py-3 border-b border-gray-700/50">
                <h3 className="text-lg font-semibold text-white flex items-center gap-2">
                    💬 Group Chat
                    <span className="text-xs text-gray-500 font-normal">
                        ({messages.length} messages)
                    </span>
                </h3>
            </div>

            {/* Error */}
            {error && (
                <div className="px-4 py-2 bg-red-500/10 text-red-400 text-sm">
                    {error}
                </div>
            )}

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
                {isLoading ? (
                    <div className="flex items-center justify-center h-full">
                        <Spinner />
                    </div>
                ) : messages.length === 0 ? (
                    <div className="flex flex-col items-center justify-center h-full text-gray-500">
                        <span className="text-3xl mb-2">💬</span>
                        <p className="text-sm">No messages yet</p>
                        <p className="text-xs">Start the conversation!</p>
                    </div>
                ) : (
                    <>
                        {messages.map((message) => (
                            <ChatMessage
                                key={message.id}
                                message={message}
                                isOwnMessage={message.user_id === user?.id}
                            />
                        ))}
                        <div ref={messagesEndRef} />
                    </>
                )}
            </div>

            {/* Input */}
            <div className="p-3 border-t border-gray-700/50">
                <form onSubmit={sendMessage} className="flex gap-2">
                    <div className="relative flex-1">
                        <input
                            type="text"
                            value={newMessage}
                            onChange={(e) => setNewMessage(e.target.value)}
                            placeholder="Type a message..."
                            className="w-full px-4 py-2.5 pr-12 bg-gray-800 border border-gray-700 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-violet-500"
                            disabled={isSending}
                        />

                        {/* GIF Button */}
                        <button
                            type="button"
                            onClick={() => setShowGifPicker(!showGifPicker)}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-violet-400 transition-colors font-semibold text-sm"
                        >
                            GIF
                        </button>

                        {/* GIF Picker */}
                        <AnimatePresence>
                            {showGifPicker && (
                                <GifPicker
                                    onSelect={sendGif}
                                    onClose={() => setShowGifPicker(false)}
                                />
                            )}
                        </AnimatePresence>
                    </div>

                    <button
                        type="submit"
                        disabled={!newMessage.trim() || isSending}
                        className="px-4 py-2.5 bg-violet-600 hover:bg-violet-700 disabled:bg-gray-700 disabled:cursor-not-allowed text-white rounded-xl font-medium transition-colors"
                    >
                        {isSending ? '...' : 'Send'}
                    </button>
                </form>
            </div>
        </Card>
    );
}
