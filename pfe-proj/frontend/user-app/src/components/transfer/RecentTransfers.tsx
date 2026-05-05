"use client";

import React, { useEffect, useState } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { useAuth } from '@/contexts/AuthContext';
import { CheckCircle2 } from 'lucide-react';
import { fetchMyTransfers, type ApiTransfer } from '@/lib/api';

function formatDate(createdAt: string | null): string {
    if (!createdAt) return '—';
    try {
        const d = new Date(createdAt);
        return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
    } catch {
        return '—';
    }
}

function formatAmount(amount: number): string {
    return `- TND ${Math.abs(amount).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 3 })}`;
}

export default function RecentTransfers() {
    const { t } = useLanguage();
    const { token } = useAuth();
    const [transfers, setTransfers] = useState<ApiTransfer[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (!token) {
            setLoading(false);
            return;
        }
        setLoading(true);
        setError(null);
        fetchMyTransfers(token)
            .then(setTransfers)
            .catch(() => setError('Failed to load transfers'))
            .finally(() => setLoading(false));
    }, [token]);

    return (
        <div className="bg-[var(--card-bg)] border border-[var(--card-border)] rounded-2xl p-6 h-full flex flex-col">
            <h3 className="text-xl font-medium mb-6">{t('transfer.recent.title')}</h3>

            <div className="flex flex-col gap-5 overflow-y-auto pr-2 scrollbar-hide min-h-0">
                {loading && (
                    <div className="text-xs text-[var(--text-muted)] py-2">Loading...</div>
                )}
                {error && (
                    <div className="text-xs text-[var(--danger)] py-2">{error}</div>
                )}
                {!loading && !error && transfers.length === 0 && (
                    <div className="text-xs text-[var(--text-muted)] py-2">No transfers yet</div>
                )}
                {!loading && !error && transfers.map((item) => (
                    <div
                        key={item.id}
                        className="flex items-center justify-between p-3 hover:bg-[var(--background)] rounded-xl transition-colors cursor-default"
                    >
                        <div className="flex items-center gap-4">
                            <div className="w-10 h-10 rounded-full bg-[var(--background)] border border-[var(--card-border)] flex items-center justify-center text-[var(--text-muted)] text-sm font-medium">
                                {item.toUserName.charAt(0).toUpperCase()}
                            </div>
                            <div className="flex flex-col">
                                <span className="font-medium text-sm text-[var(--foreground)]">
                                    {item.toUserName}
                                </span>
                                <span className="text-xs text-[var(--text-muted)]">
                                    {formatDate(item.createdAt)}
                                </span>
                            </div>
                        </div>
                        <div className="flex flex-col items-end gap-1">
                            <span className="font-semibold text-sm text-[var(--foreground)]">
                                {formatAmount(item.amount)}
                            </span>
                            <div className="flex items-center gap-1.5 opacity-80">
                                <CheckCircle2 className="w-4 h-4 text-[var(--success)]" />
                                <span className="text-[10px] uppercase font-bold tracking-wider text-[var(--success)]">
                                    completed
                                </span>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
