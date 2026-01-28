'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CHAT_GIFS } from '../data/gifs';

interface GifPickerProps {
    onSelect: (gifUrl: string) => void;
    onClose: () => void;
}

export function GifPicker({ onSelect, onClose }: GifPickerProps) {
    const [search, setSearch] = useState('');

    const filteredGifs = CHAT_GIFS.filter(
        (gif) =>
            gif.name.toLowerCase().includes(search.toLowerCase()) ||
            gif.category.toLowerCase().includes(search.toLowerCase())
    );

    return (
        <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            className="absolute bottom-full left-0 mb-2 w-80 bg-gray-900 border border-gray-700 rounded-xl shadow-xl overflow-hidden z-50"
        >
            {/* Header */}
            <div className="p-3 border-b border-gray-700 flex items-center justify-between">
                <span className="text-sm font-medium text-white">Choose a GIF</span>
                <button
                    onClick={onClose}
                    className="text-gray-400 hover:text-white transition-colors"
                >
                    ✕
                </button>
            </div>

            {/* Search */}
            <div className="p-2">
                <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search..."
                    className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white text-sm placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-violet-500"
                />
            </div>

            {/* GIF Grid */}
            <div className="p-2 grid grid-cols-2 gap-2 max-h-60 overflow-y-auto">
                {filteredGifs.map((gif) => (
                    <motion.button
                        key={gif.id}
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => onSelect(gif.url)}
                        className="relative aspect-video rounded-lg overflow-hidden bg-gray-800 border border-gray-700 hover:border-violet-500 transition-colors"
                    >
                        <img
                            src={gif.url}
                            alt={gif.name}
                            className="w-full h-full object-cover"
                        />
                        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent p-1">
                            <p className="text-xs text-white truncate">{gif.name}</p>
                        </div>
                    </motion.button>
                ))}
            </div>

            {filteredGifs.length === 0 && (
                <div className="p-4 text-center text-gray-500 text-sm">
                    No GIFs found
                </div>
            )}
        </motion.div>
    );
}
