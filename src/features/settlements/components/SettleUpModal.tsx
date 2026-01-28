'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Modal, Button } from '@/components/ui';
import { formatCurrency } from '@/lib';
import type { SimplifiedDebt } from '../utils/debtSimplification';

interface SettleUpModalProps {
    isOpen: boolean;
    onClose: () => void;
    debt: SimplifiedDebt | null;
    isReceiving: boolean; // true if current user is receiving money
    onConfirm: (proofFile?: File) => Promise<void>;
}

const MEME_GIFS = {
    pay: '/resources/chat_gifs/Scrooge_McDuck_swimming.gif',
    receive: '/resources/chat_gifs/Scrooge_McDuck_swimming.gif',
};

const MEME_QUOTES = {
    pay: [
        "Money goes brrrr! 💸",
        "Another one bites the dust!",
        "Debt = Destroyed 🔥",
    ],
    receive: [
        "Cha-ching! 💰",
        "Show me the money!",
        "Finally! 🎉",
    ],
};

export function SettleUpModal({
    isOpen,
    onClose,
    debt,
    isReceiving,
    onConfirm,
}: SettleUpModalProps) {
    const [proofFile, setProofFile] = useState<File | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [showSuccess, setShowSuccess] = useState(false);

    if (!debt) return null;

    const handleConfirm = async () => {
        setIsSubmitting(true);
        try {
            await onConfirm(proofFile || undefined);
            setShowSuccess(true);
            setTimeout(() => {
                setShowSuccess(false);
                onClose();
            }, 2500);
        } catch (error) {
            console.error('Settlement failed:', error);
        } finally {
            setIsSubmitting(false);
        }
    };

    const randomQuote = MEME_QUOTES[isReceiving ? 'receive' : 'pay'][
        Math.floor(Math.random() * 3)
    ];

    return (
        <Modal
            isOpen={isOpen}
            onClose={onClose}
            title={showSuccess ? '🎉 Settled!' : isReceiving ? 'Confirm Payment Received' : 'Settle Up'}
        >
            <AnimatePresence mode="wait">
                {showSuccess ? (
                    <motion.div
                        key="success"
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.8 }}
                        className="text-center py-8"
                    >
                        {/* Meme GIF */}
                        <div className="w-48 h-36 mx-auto mb-4 rounded-xl overflow-hidden bg-gray-800">
                            <img
                                src={MEME_GIFS[isReceiving ? 'receive' : 'pay']}
                                alt="Success"
                                className="w-full h-full object-cover"
                            />
                        </div>
                        <p className="text-2xl font-bold text-white mb-2">{randomQuote}</p>
                        <p className="text-gray-400">
                            {formatCurrency(debt.amount)} {isReceiving ? 'received' : 'paid'}!
                        </p>
                    </motion.div>
                ) : (
                    <motion.div
                        key="form"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                    >
                        {/* Payment Info */}
                        <div className="mb-6 p-4 rounded-xl bg-gray-800/50 border border-gray-700">
                            <div className="flex items-center justify-between mb-2">
                                <span className="text-gray-400">
                                    {isReceiving ? 'From' : 'To'}
                                </span>
                                <span className="text-white font-medium">
                                    {isReceiving ? debt.fromName : debt.toName}
                                </span>
                            </div>
                            <div className="flex items-center justify-between">
                                <span className="text-gray-400">Amount</span>
                                <span className={`text-2xl font-bold ${isReceiving ? 'text-green-400' : 'text-red-400'}`}>
                                    {isReceiving ? '+' : '-'}{formatCurrency(debt.amount)}
                                </span>
                            </div>
                        </div>

                        {/* Payment Proof Upload */}
                        {!isReceiving && (
                            <div className="mb-6">
                                <label className="block text-sm font-medium text-gray-300 mb-2">
                                    Payment Proof (optional)
                                </label>
                                <input
                                    type="file"
                                    accept="image/*"
                                    onChange={(e) => setProofFile(e.target.files?.[0] || null)}
                                    className="w-full text-gray-400 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:bg-violet-500/20 file:text-violet-300 hover:file:bg-violet-500/30 file:cursor-pointer"
                                />
                                {proofFile && (
                                    <p className="text-sm text-green-400 mt-2">
                                        📎 {proofFile.name}
                                    </p>
                                )}
                            </div>
                        )}

                        {/* Actions */}
                        <div className="flex gap-3">
                            <Button
                                variant="secondary"
                                onClick={onClose}
                                className="flex-1"
                            >
                                Cancel
                            </Button>
                            <Button
                                onClick={handleConfirm}
                                isLoading={isSubmitting}
                                className="flex-1"
                            >
                                {isReceiving ? 'Confirm Received' : 'Mark as Paid'}
                            </Button>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </Modal>
    );
}
