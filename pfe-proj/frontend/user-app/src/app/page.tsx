"use client";

import React, { useEffect, useState } from 'react';
import MetricCard from '@/components/dashboard/MetricCard';
import MyCardsWidget from '@/components/dashboard/MyCardsWidget';
import TransactionsTable from '@/components/dashboard/TransactionsTable';
import BalanceChart from '@/components/dashboard/BalanceChart';
import ExpenseChart from '@/components/dashboard/ExpenseChart';
import SavingPlans from '@/components/dashboard/SavingPlans';
import QuickTransfer from '@/components/dashboard/QuickTransfer';
import { useAuth } from '@/contexts/AuthContext';
import {
  fetchMyAccount,
  fetchMyCards,
  fetchMyTransactions,
  type ApiUserAccount,
  type ApiCard,
  type ApiAccountTransaction,
} from '@/lib/api';
import { Wallet, CreditCard, ShoppingBag } from 'lucide-react';

function formatTnd(value: number): string {
  return `TND ${value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

export default function DashboardPage() {
  const { token } = useAuth();
  const [account, setAccount] = useState<ApiUserAccount | null>(null);
  const [cards, setCards] = useState<ApiCard[]>([]);
  const [transactions, setTransactions] = useState<ApiAccountTransaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refetchBalanceAndTransactions = () => {
    if (!token) return;
    Promise.all([fetchMyAccount(token), fetchMyTransactions(token)])
      .then(([acc, txList]) => {
        setAccount(acc);
        setTransactions(txList);
      })
      .catch(() => {});
  };

  useEffect(() => {
    if (!token) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    Promise.all([
      fetchMyAccount(token),
      fetchMyCards(token),
      fetchMyTransactions(token),
    ])
      .then(([acc, cardList, txList]) => {
        setAccount(acc);
        setCards(cardList);
        setTransactions(txList);
      })
      .catch((err) => setError(err instanceof Error ? err.message : 'Failed to load dashboard'))
      .finally(() => setLoading(false));
  }, [token]);

  const balance = account?.balance ?? 0;
  const now = Date.now();
  const thirtyDaysAgo = now - 30 * 24 * 60 * 60 * 1000;
  const spending = transactions
    .filter((t) => t.type === 'WITHDRAW' && (t.createdAt ? new Date(t.createdAt).getTime() >= thirtyDaysAgo : false))
    .reduce((sum, t) => sum + Math.abs(Number(t.amount)), 0);
  const saved = transactions
    .filter((t) => t.type === 'DEPOSIT')
    .reduce((sum, t) => sum + Math.abs(Number(t.amount)), 0);

  const balanceChartData = (() => {
    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const byMonth: Record<string, { income: number; expense: number }> = {};
    transactions.forEach((t) => {
      if (!t.createdAt) return;
      const d = new Date(t.createdAt);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      if (!byMonth[key]) byMonth[key] = { income: 0, expense: 0 };
      if (t.type === 'SAVING_DEPOSIT' || t.type === 'SAVING_WITHDRAW') return;
      const amt = Math.abs(Number(t.amount));
      if (t.type === 'DEPOSIT') byMonth[key].income += amt;
      else if (t.type === 'WITHDRAW') byMonth[key].expense += amt;
    });
    // Always show last 6 months so the chart has a proper axis and areas render correctly
    const now = new Date();
    const result: { month: string; income: number; expense: number }[] = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      const v = byMonth[key] ?? { income: 0, expense: 0 };
      result.push({
        month: `${monthNames[d.getMonth()]} ${String(d.getFullYear()).slice(2)}`,
        income: v.income,
        expense: v.expense,
      });
    }
    return result;
  })();

  const withdrawalsTotal = transactions
    .filter((t) => t.type === 'WITHDRAW')
    .reduce((sum, t) => sum + Math.abs(Number(t.amount)), 0);

  if (loading) {
    return (
      <div className="flex flex-col gap-6 w-full">
        {/* Top row: metric cards + my cards */}
        <section className="flex flex-col xl:flex-row gap-6 w-full">
          <div className="flex flex-col md:flex-row gap-6 flex-[2]">
            {[1, 2, 3].map((i) => (
              <div key={i} className="bg-card border border-border-card rounded-2xl p-6 flex-1 flex flex-col justify-between">
                <div className="w-10 h-10 rounded-xl bg-muted/50 animate-pulse mb-6" />
                <div className="space-y-2">
                  <div className="h-3 w-16 bg-muted/50 rounded animate-pulse" />
                  <div className="h-8 w-28 bg-muted/50 rounded animate-pulse" />
                </div>
              </div>
            ))}
          </div>
          <div className="flex-1 min-w-[320px] bg-card border border-border-card rounded-2xl p-6 flex flex-col">
            <div className="flex justify-between items-center mb-6">
              <div className="h-4 w-20 bg-muted/50 rounded animate-pulse" />
              <div className="h-8 w-14 rounded-full bg-muted/50 animate-pulse" />
            </div>
            <div className="flex-[2] bg-muted/30 rounded-xl min-h-[130px] animate-pulse" />
          </div>
        </section>

        {/* Middle row: transactions table + balance chart */}
        <section className="flex flex-col xl:flex-row gap-6 w-full">
          <div className="bg-card border border-border-card rounded-2xl flex-[2] p-6 min-h-[400px] flex flex-col">
            <div className="flex justify-between mb-6">
              <div className="h-4 w-32 bg-muted/50 rounded animate-pulse" />
              <div className="flex gap-3">
                <div className="h-8 w-20 bg-muted/50 rounded animate-pulse" />
                <div className="h-8 w-24 bg-muted/50 rounded animate-pulse" />
              </div>
            </div>
            <div className="border-b border-border-card pb-3 mb-2 grid grid-cols-6 gap-4">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <div key={i} className="h-3 bg-muted/50 rounded animate-pulse" />
              ))}
            </div>
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="grid grid-cols-6 gap-4 py-3 border-b border-transparent">
                <div className="h-4 w-full bg-muted/40 rounded animate-pulse" />
                <div className="h-4 w-14 bg-muted/40 rounded animate-pulse" />
                <div className="h-4 w-12 bg-muted/40 rounded animate-pulse" />
                <div className="h-4 w-20 bg-muted/40 rounded animate-pulse" />
                <div className="h-4 w-16 bg-muted/40 rounded animate-pulse" />
                <div className="h-4 w-16 bg-muted/40 rounded animate-pulse ml-auto" />
              </div>
            ))}
          </div>
          <div className="bg-card border border-border-card rounded-2xl flex-1 p-6 min-w-[320px] flex flex-col min-h-[320px]">
            <div className="flex justify-between mb-6">
              <div className="space-y-1">
                <div className="h-4 w-36 bg-muted/50 rounded animate-pulse" />
                <div className="h-3 w-20 bg-muted/40 rounded animate-pulse" />
              </div>
              <div className="flex gap-4">
                <div className="h-3 w-12 bg-muted/40 rounded animate-pulse" />
                <div className="h-3 w-12 bg-muted/40 rounded animate-pulse" />
              </div>
            </div>
            <div className="flex-1 min-h-[250px] bg-muted/20 rounded animate-pulse" />
          </div>
        </section>

        {/* Bottom row: expense chart + saving plans + quick transfer */}
        <section className="flex flex-col lg:flex-row gap-6 w-full mt-2">
          <div className="flex-1 min-w-[300px] bg-card border border-border-card rounded-2xl p-6 flex flex-col min-h-[320px]">
            <div className="h-4 w-32 bg-muted/50 rounded animate-pulse mb-6" />
            <div className="flex-1 min-h-[250px] bg-muted/20 rounded-full animate-pulse" />
          </div>
          <div className="flex-[1.2] min-w-[320px] bg-card border border-border-card rounded-2xl p-6 flex flex-col min-h-[320px]">
            <div className="h-4 w-28 bg-muted/50 rounded animate-pulse mb-6" />
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-14 bg-muted/30 rounded-xl animate-pulse" />
              ))}
            </div>
          </div>
          <div className="flex-[0.8] min-w-[300px] bg-card border border-border-card rounded-2xl p-6 flex flex-col min-h-[320px]">
            <div className="h-4 w-24 bg-muted/50 rounded animate-pulse mb-6" />
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-12 bg-muted/30 rounded-lg animate-pulse" />
              ))}
            </div>
          </div>
        </section>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col gap-6 w-full">
        <div className="bg-card border border-border-card rounded-2xl p-6 text-center text-muted">
          {error}
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6 w-full">
      {/* Top Row Widgets */}
      <section className="flex flex-col xl:flex-row gap-6 w-full">
        <div className="flex flex-col md:flex-row gap-6 flex-[2]">
          <MetricCard label="Total Balance" value={formatTnd(balance)} icon={Wallet} />
          <MetricCard label="Total Spending" value={formatTnd(spending)} icon={CreditCard} />
        </div>
        <div className="flex flex-1 min-w-[320px]">
          <MyCardsWidget cards={cards} account={account ?? undefined} />
        </div>
      </section>

      <section className="flex flex-col xl:flex-row gap-6 w-full">
        <TransactionsTable limit={5} transactions={transactions} cards={cards} />
        <BalanceChart data={balanceChartData} />
      </section>

      <section className="flex flex-col lg:flex-row gap-6 w-full mt-2 items-start">
        <div className="flex-[2] min-w-[320px] w-full lg:w-auto">
          <SavingPlans onBalanceChange={refetchBalanceAndTransactions} />
        </div>
        <div className="flex-1 min-w-[300px] w-full lg:w-auto">
          <QuickTransfer />
        </div>
      </section>
    </div>
  );
}
