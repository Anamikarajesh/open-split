'use client';

import { cn } from '@/lib';

interface SpinnerProps {
    size?: 'sm' | 'md' | 'lg';
    className?: string;
}

export function Spinner({ size = 'md', className }: SpinnerProps) {
    const sizes = {
        sm: 'h-4 w-4',
        md: 'h-8 w-8',
        lg: 'h-12 w-12',
    };

    return (
        <div
            className={cn(
                'animate-spin rounded-full border-2 border-gray-600 border-t-violet-500',
                sizes[size],
                className
            )}
        />
    );
}

interface LoadingOverlayProps {
    message?: string;
}

export function LoadingOverlay({ message = 'Processing...' }: LoadingOverlayProps) {
    return (
        <div className="absolute inset-0 bg-black/60 backdrop-blur-sm flex flex-col items-center justify-center rounded-xl z-10">
            <Spinner size="lg" />
            <p className="mt-4 text-white font-medium">{message}</p>
        </div>
    );
}
