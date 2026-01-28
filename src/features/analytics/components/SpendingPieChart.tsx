'use client';

import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts';
import { motion } from 'framer-motion';
import { formatCurrency } from '@/lib';

interface CategoryData {
    name: string;
    value: number;
    color: string;
    icon: string;
}

interface SpendingPieChartProps {
    data: CategoryData[];
    total: number;
}

export function SpendingPieChart({ data, total }: SpendingPieChartProps) {
    if (data.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center h-64 text-gray-500">
                <span className="text-4xl mb-2">📊</span>
                <p>No spending data yet</p>
            </div>
        );
    }

    return (
        <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="h-72"
        >
            <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                    <Pie
                        data={data}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={90}
                        paddingAngle={2}
                        dataKey="value"
                        animationBegin={0}
                        animationDuration={800}
                    >
                        {data.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color} stroke="transparent" />
                        ))}
                    </Pie>
                    <Tooltip
                        content={({ active, payload }) => {
                            if (active && payload && payload.length) {
                                const item = payload[0].payload as CategoryData;
                                const percentage = ((item.value / total) * 100).toFixed(1);
                                return (
                                    <div className="bg-gray-900 border border-gray-700 rounded-lg p-3 shadow-xl">
                                        <p className="text-white font-medium flex items-center gap-2">
                                            <span>{item.icon}</span> {item.name}
                                        </p>
                                        <p className="text-violet-400 font-semibold">
                                            {formatCurrency(item.value)}
                                        </p>
                                        <p className="text-gray-400 text-sm">{percentage}% of total</p>
                                    </div>
                                );
                            }
                            return null;
                        }}
                    />
                    <Legend
                        content={({ payload }) => (
                            <div className="flex flex-wrap justify-center gap-3 mt-4">
                                {payload?.map((entry: any, index: number) => (
                                    <div key={index} className="flex items-center gap-1.5 text-sm">
                                        <div
                                            className="w-3 h-3 rounded-full"
                                            style={{ backgroundColor: entry.color }}
                                        />
                                        <span className="text-gray-400">{entry.value}</span>
                                    </div>
                                ))}
                            </div>
                        )}
                    />
                </PieChart>
            </ResponsiveContainer>

            {/* Center text */}
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none" style={{ marginTop: '-2rem' }}>
                <div className="text-center">
                    <p className="text-2xl font-bold text-white">{formatCurrency(total)}</p>
                    <p className="text-xs text-gray-400">Total Spent</p>
                </div>
            </div>
        </motion.div>
    );
}
