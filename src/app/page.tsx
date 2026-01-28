'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { useAuth } from '@/context/AuthContext';
import { Container, Header } from '@/components/layout';
import { Button, Spinner } from '@/components/ui';

export default function HomePage() {
  const { user, isLoading } = useAuth();
  const router = useRouter();

  // Redirect authenticated users to dashboard
  useEffect(() => {
    if (!isLoading && user) {
      router.push('/dashboard');
    }
  }, [user, isLoading, router]);

  // Show loading while checking auth
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Spinner size="lg" />
      </div>
    );
  }

  // Show landing page for non-authenticated users
  return (
    <div className="relative">
      <Header />
      {/* Hero Section */}
      <section className="py-20 md:py-32 pt-32">
        <Container size="md">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-center"
          >
            {/* Badge */}
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.1 }}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-violet-500/10 border border-violet-500/20 mb-8"
            >
              <span className="w-2 h-2 rounded-full bg-violet-500 animate-pulse" />
              <span className="text-sm text-violet-300">
                Smart Expense Splitting
              </span>
            </motion.div>

            {/* Headline */}
            <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold mb-6">
              Split Bills
              <br />
              <span className="gradient-text">The Smart Way</span>
            </h1>

            {/* Subheadline */}
            <p className="text-lg md:text-xl text-gray-400 max-w-2xl mx-auto mb-10">
              Create groups, add expenses, and split costs fairly among friends.
              Track who owes what with our meme-inspired debt tracker. 💸
            </p>

            {/* CTA */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="flex flex-col sm:flex-row items-center justify-center gap-4"
            >
              <Link href="/login">
                <Button size="lg" className="glow-violet animate-pulse-glow">
                  Get Started Free
                  <svg
                    className="w-5 h-5 ml-2"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M13 7l5 5m0 0l-5 5m5-5H6"
                    />
                  </svg>
                </Button>
              </Link>
            </motion.div>
          </motion.div>
        </Container>
      </section>

      {/* Features Section */}
      <section className="py-20 border-t border-gray-800/50">
        <Container>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
              How It Works
            </h2>
            <p className="text-gray-400 max-w-xl mx-auto">
              Three simple steps to fair bill splitting
            </p>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                icon: '👥',
                title: 'Create Groups',
                description: 'Invite friends via shareable links and start tracking expenses together',
              },
              {
                icon: '💰',
                title: 'Add Expenses',
                description: 'Record expenses with categories, attach receipts, and split costs',
              },
              {
                icon: '✅',
                title: 'Settle Up',
                description: 'See who owes what and mark debts as paid with proof of payment',
              },
            ].map((feature, index) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className="relative p-6 rounded-2xl bg-gray-800/30 border border-gray-700/50 hover:border-violet-500/30 transition-colors group"
              >
                <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-violet-500/20 to-purple-500/20 text-4xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                  {feature.icon}
                </div>
                <h3 className="text-xl font-semibold text-white mb-2">
                  {feature.title}
                </h3>
                <p className="text-gray-400">{feature.description}</p>

                {/* Step number */}
                <div className="absolute top-4 right-4 w-8 h-8 rounded-full bg-violet-500/10 text-violet-400 text-sm font-semibold flex items-center justify-center">
                  {index + 1}
                </div>
              </motion.div>
            ))}
          </div>
        </Container>
      </section>

      {/* Meme Quote Section */}
      <section className="py-12 text-center">
        <motion.p
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          className="text-gray-500 italic"
        >
          "I am the one who splits!" - Walter White, probably 🔪
        </motion.p>
      </section>

      {/* CTA Section */}
      <section className="py-20">
        <Container size="md">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            className="text-center p-12 rounded-3xl bg-gradient-to-br from-violet-500/10 to-purple-500/10 border border-violet-500/20"
          >
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
              Ready to Split?
            </h2>
            <p className="text-gray-400 mb-8">
              No more awkward conversations about money. Just fair, easy splitting.
            </p>
            <Link href="/login">
              <Button size="lg">
                Sign In with Google
              </Button>
            </Link>
          </motion.div>
        </Container>
      </section>
    </div>
  );
}
