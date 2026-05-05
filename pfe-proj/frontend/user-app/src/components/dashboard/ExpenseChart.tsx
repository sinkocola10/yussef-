"use client";

import React, { useMemo } from 'react';
import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { MoreHorizontal } from 'lucide-react';

const demoData = [
    { name: 'Shopping', value: 45, color: '#F09831' },
    { name: 'Workspace', value: 35, color: '#3d52b9' },
    { name: 'Food', value: 20, color: '#2A2B31' },
];

interface ExpenseChartProps {
  withdrawalsTotal?: number;
}

export default function ExpenseChart({ withdrawalsTotal }: ExpenseChartProps) {
    const data = useMemo(() => {
        if (withdrawalsTotal != null && withdrawalsTotal > 0) {
            return [{ name: 'Withdrawals', value: 100, color: '#F09831' }];
        }
        return demoData;
    }, [withdrawalsTotal]);

    return (
        <div className="bg-card border border-border-card rounded-2xl flex-[0.8] p-6 flex flex-col min-w-[300px]">
            <div className="flex justify-between items-center mb-6">
                <h3 className="text-base font-medium">Expense Statistic</h3>
                <MoreHorizontal className="w-4 h-4 text-muted cursor-pointer hover:text-foreground" />
            </div>

            <div className="w-full h-[250px] flex items-center justify-center -ml-4">
                <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                        <Pie
                            data={data}
                            cx="50%"
                            cy="50%"
                            innerRadius={70}
                            outerRadius={100}
                            paddingAngle={2}
                            dataKey="value"
                            stroke="none"
                        >
                            {data.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={entry.color} />
                            ))}
                        </Pie>
                        <Tooltip
                            contentStyle={{ backgroundColor: 'var(--card-border)', border: 'none', borderRadius: '8px', color: 'var(--foreground)' }}
                            itemStyle={{ color: 'var(--foreground)' }}
                            formatter={(value: unknown) => [withdrawalsTotal != null && withdrawalsTotal > 0 ? `TND ${Number(withdrawalsTotal).toLocaleString()}` : `${value}%`]}
                        />
                        <Legend
                            verticalAlign="bottom"
                            height={36}
                            iconType="circle"
                            wrapperStyle={{ fontSize: '12px', color: 'var(--text-muted)', paddingTop: '10px' }}
                        />
                    </PieChart>
                </ResponsiveContainer>
            </div>
        </div>
    );
}
