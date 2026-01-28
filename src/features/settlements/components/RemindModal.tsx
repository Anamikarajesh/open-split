'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { Modal, Button } from '@/components/ui';
import type { SimplifiedDebt } from '../utils/debtSimplification';

interface RemindModalProps {
    isOpen: boolean;
    onClose: () => void;
    debt: SimplifiedDebt | null;
}

const REMINDER_MEMES = [
    { gif: '/resources/chat_gifs/walter-white-breaking-bad.gif', text: "I am the one who splits!" },
    { gif: '/resources/chat_gifs/wheres-my-money.gif', text: "Where's my money?!" },
];

export function RemindModal({ isOpen, onClose, debt }: RemindModalProps) {
    if (!debt) return null;

    const meme = REMINDER_MEMES[Math.floor(Math.random() * REMINDER_MEMES.length)];

    const handleSendReminder = () => {
        // In production, this would send a notification
        // For now, just show the meme and close
        setTimeout(onClose, 2000);
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose} title="Send Reminder">
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-center"
            >
                {/* Meme GIF */}
                <div className="w-64 h-48 mx-auto mb-4 rounded-xl overflow-hidden bg-gray-800">
                    <img
                        src={meme.gif}
                        alt="Reminder meme"
                        className="w-full h-full object-cover"
                    />
                </div>

                <p className="text-xl font-bold text-white mb-2">{meme.text}</p>
                <p className="text-gray-400 mb-6">
                    Send a friendly reminder to <span className="text-violet-400">{debt.fromName}</span>?
                </p>

                <div className="flex gap-3">
                    <Button variant="secondary" onClick={onClose} className="flex-1">
                        Cancel
                    </Button>
                    <Button onClick={handleSendReminder} className="flex-1">
                        🔔 Send Reminder
                    </Button>
                </div>
            </motion.div>
        </Modal>
    );
}
