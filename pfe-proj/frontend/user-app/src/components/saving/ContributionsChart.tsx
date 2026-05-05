"use client";

import React, { useEffect, useState, useCallback } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { useAuth } from '@/contexts/AuthContext';
import { fetchMySavingPlans, fetchSavingPlanContributions, type ApiSavingContribution } from '@/lib/api';

interface MonthlyPoint {
  month: string;
  amount: number;
}

function getLast6MonthKeys(): { key: string; label: string }[] {
  const now = new Date();
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const result: { key: string; label: string }[] = [];
  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    result.push({ key, label: months[d.getMonth()] });
  }
  return result;
}

export default function ContributionsChart() {
  const { token } = useAuth();
  const [data, setData] = useState<MonthlyPoint[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    if (!token) { setLoading(false); return; }
    setLoading(true);
    try {
      // Fetch all plans, then contributions for each
      const plans = await fetchMySavingPlans(token);
      const allContributions: ApiSavingContribution[] = [];
      await Promise.all(
        plans.map(async (plan) => {
          try {
            const contribs = await fetchSavingPlanContributions(token, plan.id);
            allContributions.push(...contribs);
          } catch {
            // Ignore per-plan errors
          }
        })
      );

      // Aggregate by month for MANUAL_DEPOSIT and AUTO_DEBIT contributions
      const buckets: Record<string, number> = {};
      for (const c of allContributions) {
        if (c.type !== 'MANUAL_DEPOSIT' && c.type !== 'AUTO_DEBIT') continue;
        if (!c.createdAt) continue;
        const d = new Date(c.createdAt);
        const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
        buckets[key] = (buckets[key] ?? 0) + Math.abs(Number(c.amount));
      }

      const months = getLast6MonthKeys();
      setData(months.map(({ key, label }) => ({ month: label, amount: buckets[key] ?? 0 })));
    } catch {
      // On error, show empty months
      setData(getLast6MonthKeys().map(({ label }) => ({ month: label, amount: 0 })));
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => { load(); }, [load]);

  const currentMonthIdx = data.length - 1;
  const hasAnyData = data.some((d) => d.amount > 0);

  return (
    <div className="bg-card border border-border-card rounded-2xl flex-1 p-6 flex flex-col min-w-[320px]">
      <div className="flex justify-between items-start mb-6">
        <div>
          <h3 className="text-base font-medium mb-1">Recent Contributions</h3>
          <p className="text-xs text-muted">Last 6 Months</p>
        </div>
      </div>

      {loading ? (
        <div className="flex-1 flex items-end gap-2 pb-4 min-h-[250px]">
          {[0.4, 0.6, 0.7, 0.9, 0.75, 1].map((h, i) => (
            <div key={i} className="flex-1 bg-muted/20 rounded-lg animate-pulse" style={{ height: `${h * 160}px` }} />
          ))}
        </div>
      ) : !hasAnyData ? (
        <div className="flex-1 flex flex-col items-center justify-center min-h-[250px] text-muted text-sm gap-2">
          <p>No contributions yet.</p>
          <p className="text-xs">Start by adding money to a saving plan.</p>
        </div>
      ) : (
        <div className="w-full h-[250px] mt-auto">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} margin={{ top: 10, right: 0, left: -25, bottom: 0 }}>
              <XAxis
                dataKey="month"
                axisLine={false}
                tickLine={false}
                tick={{ fill: '#8A8B95', fontSize: 12 }}
                dy={10}
              />
              <YAxis
                axisLine={false}
                tickLine={false}
                tick={{ fill: '#8A8B95', fontSize: 12 }}
                tickFormatter={(value) => `TND ${value}`}
              />
              <Tooltip
                contentStyle={{ backgroundColor: '#212128', border: 'none', borderRadius: '8px', color: '#fff' }}
                itemStyle={{ color: '#fff' }}
                cursor={{ fill: 'rgba(255,255,255,0.05)' }}
                formatter={(value: any) => [`TND ${Number(value).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`, 'Contributed']}
              />
              <Bar
                dataKey="amount"
                radius={[6, 6, 6, 6]}
                barSize={32}
                animationDuration={1200}
              >
                {data.map((_, index) => (
                  <Cell
                    key={`cell-${index}`}
                    fill={index === currentMonthIdx ? '#F09831' : '#3d52b9'}
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}
