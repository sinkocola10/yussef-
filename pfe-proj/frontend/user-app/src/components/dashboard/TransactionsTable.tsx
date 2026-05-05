"use client";

import React, { useMemo, useState } from 'react';
import { ArrowUpRight, ArrowDownRight, ArrowLeftRight } from 'lucide-react';
import clsx from 'clsx';
import { twMerge } from 'tailwind-merge';
import type { ApiAccountTransaction, ApiCard } from '@/lib/api';

// Utility for class merging
function cn(...inputs: (string | undefined | null | false)[]) {
    return twMerge(clsx(inputs));
}

type TransactionType = 'expense' | 'income' | 'exchange';
type TransactionStatus = 'completed' | 'pending';

interface Transaction {
    id: string;
    name: string;
    type: TransactionType;
    typeLabel: string;
    card: string;
    date: Date;
    amount: number;
    currency: string;
    status: TransactionStatus;
}

function apiTransactionsToTable(
  apiTransactions: ApiAccountTransaction[],
  firstCardLast4: string | null
): Transaction[] {
  return apiTransactions
    .filter((t) => t.type !== 'SAVING_DEPOSIT' && t.type !== 'SAVING_WITHDRAW')
    .map((t) => {
    const isDeposit = t.type === 'DEPOSIT';
    const amount = isDeposit ? Math.abs(Number(t.amount)) : -Math.abs(Number(t.amount));
    return {
      id: String(t.id),
      name: isDeposit ? 'Deposit' : 'Withdraw',
      type: isDeposit ? 'income' : 'expense',
      typeLabel: isDeposit ? 'Income' : 'Expense',
      card: firstCardLast4 ?? '—',
      date: t.createdAt ? new Date(t.createdAt) : new Date(),
      amount,
      currency: 'TND',
      status: 'completed' as TransactionStatus,
    };
  });
}

const today = new Date();
const subtractDays = (date: Date, days: number) => {
    const result = new Date(date);
    result.setDate(result.getDate() - days);
    return result;
};

const mockTransactions: Transaction[] = [
    { id: '1', name: 'Mcdonalds', type: 'expense', typeLabel: 'Dining', card: '4556', date: subtractDays(today, 0), amount: -5.00, currency: 'TND', status: 'completed' },
    { id: '2', name: 'From Jane Doe', type: 'income', typeLabel: 'Income', card: '9363', date: subtractDays(today, 1), amount: 600.00, currency: 'TND', status: 'completed' },
    { id: '3', name: 'EUR to TND Exchange', type: 'exchange', typeLabel: 'Transfer', card: '9363', date: subtractDays(today, 2), amount: 1050.00, currency: 'TND', status: 'completed' },
    { id: '4', name: 'Netflix Subscription', type: 'expense', typeLabel: 'Service', card: '4556', date: subtractDays(today, 5), amount: -15.99, currency: 'TND', status: 'completed' },
    { id: '5', name: 'Apple Store', type: 'expense', typeLabel: 'Shopping', card: '4556', date: subtractDays(today, 10), amount: -1200.00, currency: 'TND', status: 'pending' },
    { id: '6', name: 'Salary', type: 'income', typeLabel: 'Income', card: '9363', date: subtractDays(today, 14), amount: 3500.00, currency: 'TND', status: 'completed' },
    { id: '7', name: 'Uber Rides', type: 'expense', typeLabel: 'Transport', card: '4556', date: subtractDays(today, 18), amount: -32.50, currency: 'TND', status: 'completed' },
    { id: '8', name: 'Amazon Prime', type: 'expense', typeLabel: 'Service', card: '4556', date: subtractDays(today, 25), amount: -14.99, currency: 'TND', status: 'completed' },
    { id: '9', name: 'Starbucks', type: 'expense', typeLabel: 'Dining', card: '4556', date: subtractDays(today, 40), amount: -6.50, currency: 'TND', status: 'completed' },
    { id: '10', name: 'Freelance Payout', type: 'income', typeLabel: 'Income', card: '9363', date: subtractDays(today, 60), amount: 850.00, currency: 'TND', status: 'completed' },
    { id: '11', name: 'Gym Membership', type: 'expense', typeLabel: 'Service', card: '4556', date: subtractDays(today, 90), amount: -50.00, currency: 'TND', status: 'completed' },
    { id: '12', name: 'Grocery Store', type: 'expense', typeLabel: 'Shopping', card: '4556', date: subtractDays(today, 120), amount: -125.30, currency: 'TND', status: 'completed' },
];

interface TransactionsTableProps {
  limit?: number;
  transactions?: ApiAccountTransaction[];
  cards?: ApiCard[];
}

export default function TransactionsTable({ limit, transactions: apiTransactions, cards = [] }: TransactionsTableProps = {}) {
    const [filter, setFilter] = useState<'all' | 'income' | 'expense'>('all');
    const [dateFilter, setDateFilter] = useState<'all' | '7days' | '30days' | 'year'>('all');

    const sourceTransactions = useMemo(() => {
        if (apiTransactions != null) {
            const firstLast4 = cards[0]?.last4 ?? null;
            return apiTransactionsToTable(apiTransactions, firstLast4);
        }
        return mockTransactions;
    }, [apiTransactions, cards]);

    const filteredTransactions = sourceTransactions.filter(t => {
        // 1. Filter by Type
        const matchesType = filter === 'all' || t.type === filter;

        // 2. Filter by Date
        const todayStr = new Date();
        let matchesDate = true;

        if (dateFilter !== 'all') {
            const timeDiff = todayStr.getTime() - t.date.getTime();
            const daysDiff = timeDiff / (1000 * 3600 * 24);

            if (dateFilter === '7days') matchesDate = daysDiff <= 7;
            if (dateFilter === '30days') matchesDate = daysDiff <= 30;
            if (dateFilter === 'year') matchesDate = daysDiff <= 365;
        }

        return matchesType && matchesDate;
    });

    const displayTransactions = limit ? filteredTransactions.slice(0, limit) : filteredTransactions;

    const formatDate = (date: Date) => {
        return date.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
    };

    const getIcon = (type: TransactionType) => {
        switch (type) {
            case 'expense': return <ArrowDownRight className="w-3.5 h-3.5" />;
            case 'income': return <ArrowUpRight className="w-3.5 h-3.5" />;
            case 'exchange': return <ArrowLeftRight className="w-3.5 h-3.5" />;
        }
    };

    const getIconBg = (type: TransactionType) => {
        switch (type) {
            case 'expense': return 'bg-[rgba(239,68,68,0.1)] text-[#EF4444]';
            case 'income': return 'bg-[rgba(34,197,94,0.1)] text-[#22C55E]';
            case 'exchange': return 'bg-[#212128] text-foreground';
        }
    };

    const getTypeBadge = (type: TransactionType) => {
        switch (type) {
            case 'expense': return 'bg-[#1a1414] text-[#EF4444] border-[#EF4444]';
            case 'income': return 'bg-[#141a14] text-[#22C55E] border-[#22C55E]';
            case 'exchange': return 'bg-card text-foreground border-border-card';
        }
    };

    const formatAmount = (amount: number, currency: string) => {
        const prefix = amount > 0 ? '+' : '';
        const fractionDigits = 3; // Tunisian Dinar usually uses 3 decimal places
        return `${prefix}${Math.abs(amount).toLocaleString('en-US', { minimumFractionDigits: 3, maximumFractionDigits: 3 })} ${currency}`;
    };

    return (
        <div className="bg-card border border-border-card rounded-2xl flex-[2] flex flex-col p-6 min-h-[400px]">
            <div className="flex flex-col md:flex-row justify-between md:items-center mb-6 gap-4">
                <h3 className="text-base font-medium whitespace-nowrap">Recent Transactions</h3>

                <div className="flex flex-col sm:flex-row gap-3">
                    {/* Date Filter Dropdown */}
                    <div className="flex items-center gap-2">
                        <span className="text-xs text-muted">Time:</span>
                        <select
                            className="bg-background border border-border-card text-muted text-xs rounded-lg px-3 py-1.5 outline-none focus:border-[#F09831] transition-colors"
                            value={dateFilter}
                            onChange={(e) => setDateFilter(e.target.value as any)}
                        >
                            <option value="all">All Time</option>
                            <option value="7days">Last 7 Days</option>
                            <option value="30days">Last 30 Days</option>
                            <option value="year">This Year</option>
                        </select>
                    </div>

                    {/* Type Tabs */}
                    <div className="flex bg-background rounded-lg p-1 border border-border-card">
                        <button
                            onClick={() => setFilter('all')}
                            className={cn("px-4 py-1.5 text-xs rounded-md transition-colors", filter === 'all' ? "bg-[rgba(240,152,49,0.1)] text-[#F09831]" : "text-muted hover:text-foreground")}
                        >
                            All
                        </button>
                        <button
                            onClick={() => setFilter('income')}
                            className={cn("px-4 py-1.5 text-xs rounded-md transition-colors", filter === 'income' ? "bg-[rgba(240,152,49,0.1)] text-[#F09831]" : "text-muted hover:text-foreground")}
                        >
                            Income
                        </button>
                        <button
                            onClick={() => setFilter('expense')}
                            className={cn("px-4 py-1.5 text-xs rounded-md transition-colors", filter === 'expense' ? "bg-[rgba(240,152,49,0.1)] text-[#F09831]" : "text-muted hover:text-foreground")}
                        >
                            Expense
                        </button>
                    </div>
                </div>
            </div>

            <div className="flex flex-col gap-0 w-full overflow-x-auto">
                {/* Header */}
                <div className="grid grid-cols-[minmax(200px,2fr)_1fr_1fr_1fr_1fr_1fr] md:gap-4 py-3 text-xs text-muted font-medium border-b border-border-card mb-2 min-w-[700px]">
                    <div>Name</div>
                    <div>Type</div>
                    <div>Card</div>
                    <div>Date</div>
                    <div className="text-right">Amount</div>
                    <div className="text-right">Status</div>
                </div>

                <div className="flex flex-col gap-2 min-w-[700px]">
                    {displayTransactions.map((tx) => (
                        <div key={tx.id} className="grid grid-cols-[minmax(200px,2fr)_1fr_1fr_1fr_1fr_1fr] md:gap-4 py-3 text-sm items-center border-b border-transparent hover:bg-[rgba(255,255,255,0.02)] rounded-lg px-2 -mx-2 transition-colors cursor-pointer">

                            <div className="flex items-center gap-3">
                                <div className={cn("w-8 h-8 rounded-lg flex items-center justify-center shrink-0", getIconBg(tx.type))}>
                                    {getIcon(tx.type)}
                                </div>
                                <span className="font-medium truncate pr-2">{tx.name}</span>
                            </div>

                            <div>
                                <span className={cn("text-[10px] px-2 py-1 rounded border", getTypeBadge(tx.type))}>
                                    {tx.typeLabel}
                                </span>
                            </div>

                            <div className="text-muted text-xs font-mono">
                                •••• {tx.card}
                            </div>

                            <div className="text-muted text-xs">
                                {formatDate(tx.date)}
                            </div>

                            <div className={cn("text-right font-medium text-sm whitespace-nowrap", tx.amount > 0 ? "text-[#22C55E]" : "text-foreground")}>
                                {formatAmount(tx.amount, tx.currency)}
                            </div>

                            <div className="flex justify-end">
                                <span className={cn(
                                    "text-[10px] px-2.5 py-1 rounded-full font-medium",
                                    tx.status === 'completed' ? "bg-[rgba(34,197,94,0.1)] text-[#22C55E]" : "bg-[rgba(138,139,149,0.1)] text-muted"
                                )}>
                                    {tx.status.charAt(0).toUpperCase() + tx.status.slice(1)}
                                </span>
                            </div>

                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
