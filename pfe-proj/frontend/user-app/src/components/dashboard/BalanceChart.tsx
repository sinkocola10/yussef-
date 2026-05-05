"use client";

import React from 'react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';

const defaultData = [
    { month: 'Jan', income: 0, expense: 0 },
    { month: 'Feb', income: 0, expense: 0 },
    { month: 'Mar', income: 0, expense: 0 },
    { month: 'Apr', income: 0, expense: 0 },
    { month: 'May', income: 0, expense: 0 },
    { month: 'Jun', income: 0, expense: 0 },
];

interface BalanceChartProps {
  data?: { month: string; income: number; expense: number }[];
}

export default function BalanceChart({ data }: BalanceChartProps) {
    const chartData = data && data.length > 0 ? data : defaultData;

    return (
        <div className="bg-card border border-border-card rounded-2xl flex-1 p-6 flex flex-col min-w-[320px]">
            <div className="flex justify-between items-start mb-6 w-full">
                <div>
                    <h3 className="text-base font-medium mb-1">Balance Statement</h3>
                    <p className="text-xs text-muted">Monthly view</p>
                </div>

                <div className="flex gap-4">
                    <div className="flex items-center gap-2 text-xs">
                        <span className="w-2 h-2 rounded-full bg-[#F09831]"></span>
                        <span className="text-muted">Income</span>
                    </div>
                    <div className="flex items-center gap-2 text-xs">
                        <span className="w-2 h-2 rounded-full bg-[#EF4444]"></span>
                        <span className="text-muted">Expense</span>
                    </div>
                </div>
            </div>

            <div className="w-full h-[250px] mt-auto">
                <ResponsiveContainer width="100%" height="100%">
                    <AreaChart
                        data={chartData}
                        margin={{ top: 10, right: 0, left: 0, bottom: 0 }}
                    >
                        <defs>
                            <linearGradient id="colorIncome" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#F09831" stopOpacity={0.3} />
                                <stop offset="95%" stopColor="#F09831" stopOpacity={0} />
                            </linearGradient>
                            <linearGradient id="colorExpense" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#EF4444" stopOpacity={0.1} />
                                <stop offset="95%" stopColor="#EF4444" stopOpacity={0} />
                            </linearGradient>
                        </defs>
                        <XAxis
                            dataKey="month"
                            axisLine={false}
                            tickLine={false}
                            tick={{ fill: 'var(--text-muted)', fontSize: 12 }}
                            dy={10}
                        />
                        <YAxis hide domain={[0, 'auto']} />
                        <Tooltip
                            contentStyle={{ backgroundColor: 'var(--card-border)', border: 'none', borderRadius: '8px', color: 'var(--foreground)' }}
                            itemStyle={{ color: 'var(--foreground)' }}
                        />
                        <Area
                            type="monotone"
                            dataKey="expense"
                            stroke="#EF4444"
                            strokeWidth={3}
                            fillOpacity={1}
                            fill="url(#colorExpense)"
                        />
                        <Area
                            type="monotone"
                            dataKey="income"
                            stroke="#F09831"
                            strokeWidth={3}
                            fillOpacity={1}
                            fill="url(#colorIncome)"
                        />
                    </AreaChart>
                </ResponsiveContainer>
            </div>
        </div>
    );
}
