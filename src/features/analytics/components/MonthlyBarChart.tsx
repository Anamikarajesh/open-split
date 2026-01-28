'use client';

import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    Tooltip,
    ResponsiveContainer,
    CartesianGrid,
} from 'recharts';
import { motion } from 'framer-motion';
import { formatCurrency } from '@/lib';

interface MonthlyData {
    month: string;
    amount: number;
}

interface MonthlyBarChartProps {
    data: MonthlyData[];
}

export function MonthlyBarChart({ data }: MonthlyBarChartProps) {
    if (data.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center h-64 text-gray-500">
                <span className="text-4xl mb-2">📈</span>
                <p>No monthly data yet</p>
            </div>
        );
    }

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="h-72"
        >
            <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#374151" vertical={false} />
                    <XAxis
                        dataKey="month"
                        tick={{ fill: '#9CA3AF', fontSize: 12 }}
                        axisLine={{ stroke: '#374151' }}
                        tickLine={false}
                    />
                    <YAxis
                        tick={{ fill: '#9CA3AF', fontSize: 12 }}
                        axisLine={false}
                        tickLine={false}
                        tickFormatter={(value) => `₹${value >= 1000 ? `${(value / 1000).toFixed(0)}k` : value}`}
                    />
                    <Tooltip
                        cursor={{ fill: 'rgba(139, 92, 246, 0.1)' }}
                        content={({ active, payload, label }) => {
                            if (active && payload && payload.length) {
                                return (
                                    <div className="bg-gray-900 border border-gray-700 rounded-lg p-3 shadow-xl">
                                        <p className="text-gray-300 text-sm">{label}</p>
                                        <p className="text-violet-400 font-semibold text-lg">
                                            {formatCurrency(payload[0].value as number)}
                                        </p>
                                    </div>
                                );
                            }
                            return null;
                        }}
                    />
                    <Bar
                        dataKey="amount"
                        fill="url(#colorGradient)"
                        radius={[4, 4, 0, 0]}
                        animationDuration={800}
                    />
                    <defs>
                        <linearGradient id="colorGradient" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="#8B5CF6" />
                            <stop offset="100%" stopColor="#6D28D9" />
                        </linearGradient>
                    </defs>
                </BarChart>
            </ResponsiveContainer>
        </motion.div>
    );
}
