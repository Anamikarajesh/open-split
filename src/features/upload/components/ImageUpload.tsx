'use client';

import { useCallback, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib';
import { LoadingOverlay } from '@/components/ui';

interface ImageUploadProps {
    onImageSelect: (file: File) => void;
    isProcessing?: boolean;
    className?: string;
}

export function ImageUpload({
    onImageSelect,
    isProcessing = false,
    className,
}: ImageUploadProps) {
    const [isDragging, setIsDragging] = useState(false);
    const [preview, setPreview] = useState<string | null>(null);

    const handleFile = useCallback(
        (file: File) => {
            if (!file.type.startsWith('image/')) {
                alert('Please upload an image file');
                return;
            }

            // Create preview
            const url = URL.createObjectURL(file);
            setPreview(url);

            // Trigger callback
            onImageSelect(file);
        },
        [onImageSelect]
    );

    const handleDrop = useCallback(
        (e: React.DragEvent) => {
            e.preventDefault();
            setIsDragging(false);

            const file = e.dataTransfer.files[0];
            if (file) handleFile(file);
        },
        [handleFile]
    );

    const handleDragOver = useCallback((e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(true);
    }, []);

    const handleDragLeave = useCallback((e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(false);
    }, []);

    const handleInputChange = useCallback(
        (e: React.ChangeEvent<HTMLInputElement>) => {
            const file = e.target.files?.[0];
            if (file) handleFile(file);
        },
        [handleFile]
    );

    const clearPreview = useCallback(() => {
        if (preview) {
            URL.revokeObjectURL(preview);
            setPreview(null);
        }
    }, [preview]);

    return (
        <div className={cn('relative', className)}>
            <AnimatePresence mode="wait">
                {preview ? (
                    <motion.div
                        key="preview"
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                        className="relative rounded-2xl overflow-hidden border border-gray-700 bg-gray-800/50"
                    >
                        {/* Image preview */}
                        <img
                            src={preview}
                            alt="Receipt preview"
                            className="w-full max-h-80 object-contain"
                        />

                        {/* Loading overlay */}
                        {isProcessing && <LoadingOverlay message="Scanning receipt..." />}

                        {/* Clear button */}
                        {!isProcessing && (
                            <button
                                onClick={clearPreview}
                                className="absolute top-3 right-3 p-2 bg-gray-900/80 rounded-full text-gray-400 hover:text-white hover:bg-gray-900 transition-colors"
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
                                        d="M6 18L18 6M6 6l12 12"
                                    />
                                </svg>
                            </button>
                        )}
                    </motion.div>
                ) : (
                    <motion.label
                        key="dropzone"
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                        onDrop={handleDrop}
                        onDragOver={handleDragOver}
                        onDragLeave={handleDragLeave}
                        className={cn(
                            'flex flex-col items-center justify-center p-8 md:p-12',
                            'border-2 border-dashed rounded-2xl cursor-pointer',
                            'transition-all duration-300',
                            isDragging
                                ? 'border-violet-500 bg-violet-500/10'
                                : 'border-gray-600 bg-gray-800/30 hover:border-violet-500/50 hover:bg-gray-800/50'
                        )}
                    >
                        {/* Icon */}
                        <motion.div
                            animate={{ y: isDragging ? -8 : 0 }}
                            className="mb-4 p-4 rounded-full bg-gradient-to-br from-violet-500/20 to-purple-500/20"
                        >
                            <svg
                                className="w-10 h-10 text-violet-400"
                                fill="none"
                                stroke="currentColor"
                                viewBox="0 0 24 24"
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={1.5}
                                    d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                                />
                            </svg>
                        </motion.div>

                        {/* Text */}
                        <p className="text-lg font-medium text-white mb-1">
                            {isDragging ? 'Drop your receipt here' : 'Upload your receipt'}
                        </p>
                        <p className="text-sm text-gray-400">
                            Drag & drop or click to browse
                        </p>

                        {/* Hidden input */}
                        <input
                            type="file"
                            accept="image/*"
                            onChange={handleInputChange}
                            className="hidden"
                        />
                    </motion.label>
                )}
            </AnimatePresence>
        </div>
    );
}
