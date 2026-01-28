'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { Container } from './Container';

export function Header() {
    return (
        <header className="fixed top-0 left-0 right-0 z-40 bg-gray-950/80 backdrop-blur-xl border-b border-gray-800/50">
            <Container>
                <div className="flex items-center justify-between h-16">
                    {/* Logo */}
                    <Link href="/" className="flex items-center gap-2">
                        <motion.div
                            whileHover={{ rotate: 15 }}
                            className="w-8 h-8 rounded-lg bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center"
                        >
                            <span className="text-white font-bold text-lg">$</span>
                        </motion.div>
                        <span className="text-xl font-bold bg-gradient-to-r from-violet-400 to-purple-400 bg-clip-text text-transparent">
                            SmartSplit
                        </span>
                    </Link>

                    {/* Navigation */}
                    <nav className="flex items-center gap-4">
                        <Link
                            href="/dashboard"
                            className="px-4 py-2 text-sm font-medium text-gray-300 hover:text-white transition-colors"
                        >
                            Dashboard
                        </Link>
                        <Link
                            href="/login"
                            className="px-4 py-2 text-sm font-medium bg-violet-600 hover:bg-violet-700 text-white rounded-lg transition-colors"
                        >
                            Sign In
                        </Link>
                    </nav>
                </div>
            </Container>
        </header>
    );
}
