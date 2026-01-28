'use client';

import { motion } from 'framer-motion';
import { formatDistanceToNow } from 'date-fns';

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

interface ChatMessageProps {
    message: Message;
    isOwnMessage: boolean;
}

export function ChatMessage({ message, isOwnMessage }: ChatMessageProps) {
    const timeAgo = formatDistanceToNow(new Date(message.created_at), {
        addSuffix: true,
    });

    return (
        <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className={`flex gap-3 ${isOwnMessage ? 'flex-row-reverse' : ''}`}
        >
            {/* Avatar */}
            <div
                className={`w-8 h-8 rounded-full flex-shrink-0 flex items-center justify-center text-white text-sm font-semibold ${isOwnMessage
                        ? 'bg-gradient-to-br from-violet-500 to-purple-600'
                        : 'bg-gradient-to-br from-gray-600 to-gray-700'
                    }`}
            >
                {message.user?.display_name?.charAt(0)?.toUpperCase() || 'U'}
            </div>

            {/* Message Bubble */}
            <div
                className={`max-w-[70%] ${isOwnMessage ? 'items-end' : 'items-start'
                    }`}
            >
                {/* Name */}
                {!isOwnMessage && (
                    <p className="text-xs text-gray-500 mb-1">
                        {message.user?.display_name || 'User'}
                    </p>
                )}

                {/* Content */}
                <div
                    className={`rounded-2xl ${isOwnMessage
                            ? 'bg-violet-600 text-white rounded-tr-sm'
                            : 'bg-gray-800 text-white rounded-tl-sm'
                        } ${message.gif_url ? 'p-1' : 'px-4 py-2'}`}
                >
                    {message.gif_url ? (
                        <div className="rounded-xl overflow-hidden">
                            <img
                                src={message.gif_url}
                                alt="GIF"
                                className="max-w-full max-h-40 object-cover"
                            />
                        </div>
                    ) : (
                        <p className="text-sm">{message.content}</p>
                    )}
                </div>

                {/* Time */}
                <p
                    className={`text-xs text-gray-500 mt-1 ${isOwnMessage ? 'text-right' : 'text-left'
                        }`}
                >
                    {timeAgo}
                </p>
            </div>
        </motion.div>
    );
}
