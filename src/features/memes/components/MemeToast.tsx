'use client';

import { useState, useEffect, createContext, useContext, ReactNode } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

// Meme configurations
export const MEME_TOASTS = {
    settle: {
        gif: '/resources/chat_gifs/Scrooge_McDuck_swimming.gif',
        text: 'Cha-ching! Money received! 💰',
        emoji: '🏊',
    },
    remind: {
        gif: '/resources/chat_gifs/walter-white-breaking-bad.gif',
        text: 'I am the one who splits!',
        emoji: '🔪',
    },
    bigspend: {
        gif: '/resources/chat_gifs/wheres-my-money.gif',
        text: "Where's my money?!",
        emoji: '💸',
    },
    cancel: {
        gif: '/resources/chat_gifs/the-punisher-wait-wait-wait-no-no-no.gif',
        text: 'Wait wait wait!',
        emoji: '✋',
    },
    success: {
        gif: '/resources/chat_gifs/Scrooge_McDuck_swimming.gif',
        text: 'Success! 🎉',
        emoji: '✅',
    },
} as const;

export type MemeToastType = keyof typeof MEME_TOASTS;

interface Toast {
    id: string;
    type: MemeToastType;
    message?: string;
}

interface MemeToastContextType {
    showToast: (type: MemeToastType, message?: string) => void;
}

const MemeToastContext = createContext<MemeToastContextType | undefined>(undefined);

export function MemeToastProvider({ children }: { children: ReactNode }) {
    const [toasts, setToasts] = useState<Toast[]>([]);

    const showToast = (type: MemeToastType, message?: string) => {
        const id = crypto.randomUUID();
        setToasts((prev) => [...prev, { id, type, message }]);

        // Auto-remove after 4 seconds
        setTimeout(() => {
            setToasts((prev) => prev.filter((t) => t.id !== id));
        }, 4000);
    };

    const removeToast = (id: string) => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
    };

    return (
        <MemeToastContext.Provider value={{ showToast }}>
            {children}

            {/* Toast Container */}
            <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-3">
                <AnimatePresence>
                    {toasts.map((toast) => {
                        const config = MEME_TOASTS[toast.type];
                        return (
                            <motion.div
                                key={toast.id}
                                initial={{ opacity: 0, x: 100, scale: 0.8 }}
                                animate={{ opacity: 1, x: 0, scale: 1 }}
                                exit={{ opacity: 0, x: 100, scale: 0.8 }}
                                className="bg-gray-900/95 backdrop-blur-lg border border-gray-700 rounded-2xl p-4 shadow-xl max-w-sm cursor-pointer"
                                onClick={() => removeToast(toast.id)}
                            >
                                <div className="flex items-center gap-3">
                                    <span className="text-3xl">{config.emoji}</span>
                                    <div>
                                        <p className="font-semibold text-white">
                                            {toast.message || config.text}
                                        </p>
                                    </div>
                                </div>
                            </motion.div>
                        );
                    })}
                </AnimatePresence>
            </div>
        </MemeToastContext.Provider>
    );
}

export function useMemeToast() {
    const context = useContext(MemeToastContext);
    if (!context) {
        throw new Error('useMemeToast must be used within MemeToastProvider');
    }
    return context;
}
