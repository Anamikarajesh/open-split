'use client';

import { ReactNode } from 'react';
import { BillProvider } from './BillContext';
import { PeopleProvider } from './PeopleContext';
import { AuthProvider } from './AuthContext';
import { MemeToastProvider } from '@/features/memes';

interface ProvidersProps {
    children: ReactNode;
}

/**
 * Combined providers wrapper
 * Add new providers here as the app scales
 */
export function Providers({ children }: ProvidersProps) {
    return (
        <AuthProvider>
            <MemeToastProvider>
                <PeopleProvider>
                    <BillProvider>{children}</BillProvider>
                </PeopleProvider>
            </MemeToastProvider>
        </AuthProvider>
    );
}
