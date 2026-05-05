"use client";

import React, { useState, useEffect, useCallback } from 'react';
import MetricCard from '@/components/dashboard/MetricCard';
import SavingPlans from '@/components/dashboard/SavingPlans';
import { PiggyBank, Target } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { fetchMySavingPlans } from '@/lib/api';

function formatTnd(amount: number) {
  return `TND ${amount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

export default function SavingPage() {
  const { token } = useAuth();
  const [plans, setPlans] = useState<Awaited<ReturnType<typeof fetchMySavingPlans>>>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadPlans = useCallback(async () => {
    if (!token) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const data = await fetchMySavingPlans(token);
      setPlans(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load saving plans');
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    loadPlans();
  }, [loadPlans]);

  const totalBalance = plans.reduce((sum, p) => sum + Number(p.currentAmount), 0);
  const totalMonthlyTarget = plans.reduce((sum, p) => sum + Number(p.monthlySaving), 0);

  return (
    <div className="flex flex-col gap-6 w-full animate-in fade-in zoom-in-95 duration-500">
      {/* Header Content */}
      <div className="mb-2">
        <h2 className="text-2xl font-medium tracking-tight mb-1 text-foreground">Your Savings Portfolio</h2>
        <p className="text-sm text-muted">Track your goals and monitor your financial growth.</p>
      </div>

      {error && (
        <p className="text-sm text-destructive">{error}</p>
      )}

      {/* Top Row Metrics */}
      <section className="flex flex-col md:flex-row gap-6 w-full">
        <div className="flex-1">
          {loading ? (
            <div className="bg-card border border-border-card rounded-2xl p-6 flex-1 min-h-[120px] animate-pulse">
              <div className="h-10 w-10 rounded-xl bg-muted/50 mb-6" />
              <div className="h-4 w-32 bg-muted/40 rounded mb-2" />
              <div className="h-8 w-28 bg-muted/50 rounded" />
            </div>
          ) : (
            <MetricCard
              label="Total Savings Balance"
              value={formatTnd(totalBalance)}
              icon={PiggyBank}
            />
          )}
        </div>
        <div className="flex-1">
          {loading ? (
            <div className="bg-card border border-border-card rounded-2xl p-6 flex-1 min-h-[120px] animate-pulse">
              <div className="h-10 w-10 rounded-xl bg-muted/50 mb-6" />
              <div className="h-4 w-28 bg-muted/40 rounded mb-2" />
              <div className="h-8 w-24 bg-muted/50 rounded" />
            </div>
          ) : (
            <MetricCard
              label="Monthly Target"
              value={formatTnd(totalMonthlyTarget)}
              icon={Target}
            />
          )}
        </div>
      </section>

      {/* Saving Plans — full width */}
      <section className="w-full">
        <p className="text-xs text-muted mb-2">Use the menu next to &quot;Saving Plans&quot; to add or delete a plan.</p>
        <SavingPlans initialPlans={plans} onPlansChange={setPlans} onBalanceChange={loadPlans} />
      </section>
    </div>
  );
}
