"use client";

import React, { useState, useEffect, useCallback } from 'react';
import { Search } from 'lucide-react';
import clsx from 'clsx';
import { useLanguage } from '@/contexts/LanguageContext';
import { useAuth } from '@/contexts/AuthContext';
import { searchBeneficiaries, type ApiBeneficiarySearchResult } from '@/lib/api';

const DEBOUNCE_MS = 300;

interface BeneficiariesListProps {
    selectedId: number | null;
    onSelect: (id: number, fullName: string) => void;
}

export default function BeneficiariesList({ selectedId, onSelect }: BeneficiariesListProps) {
    const { t } = useLanguage();
    const { token } = useAuth();
    const [query, setQuery] = useState('');
    const [results, setResults] = useState<ApiBeneficiarySearchResult[]>([]);
    const [loading, setLoading] = useState(false);

    const doSearch = useCallback(() => {
        if (!token) return;
        setLoading(true);
        searchBeneficiaries(token, query.trim())
            .then(setResults)
            .catch(() => setResults([]))
            .finally(() => setLoading(false));
    }, [token, query]);

    useEffect(() => {
        const timer = setTimeout(doSearch, DEBOUNCE_MS);
        return () => clearTimeout(timer);
    }, [doSearch]);

    return (
        <div className="bg-[var(--card-bg)] border border-[var(--card-border)] rounded-2xl p-6 h-full flex flex-col">
            <h3 className="text-xl font-medium mb-6">{t('transfer.beneficiaries.title')}</h3>

            <div className="relative mb-4">
                <div className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]">
                    <Search className="w-4 h-4" />
                </div>
                <input
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder={t('transfer.beneficiaries.searchPlaceholder') || 'Search by authenticator...'}
                    className="w-full bg-[var(--background)] border border-[var(--card-border)] rounded-xl py-2.5 pl-10 pr-4 text-[var(--foreground)] text-sm outline-none focus:border-[var(--accent-blue)] transition-colors"
                />
            </div>

            <div className="flex flex-col gap-2 overflow-y-auto pr-2 scrollbar-hide min-h-0">
                {loading && (
                    <div className="text-xs text-[var(--text-muted)] py-2">Searching...</div>
                )}
                {!loading && query.trim().length > 0 && query.trim().length < 2 && (
                    <div className="text-xs text-[var(--text-muted)] py-2">
                        Type at least 2 characters to search
                    </div>
                )}
                {!loading && results.length === 0 && query.trim().length >= 2 && (
                    <div className="text-xs text-[var(--text-muted)] py-2">No beneficiaries found</div>
                )}
                {results.map((user) => {
                    const isSelected = user.id === selectedId;
                    return (
                        <button
                            key={user.id}
                            type="button"
                            onClick={() => onSelect(user.id, user.fullName)}
                            className={clsx(
                                'flex flex-col items-start gap-0.5 p-3 rounded-xl text-left w-full transition-all duration-300 border',
                                isSelected
                                    ? 'bg-[var(--accent-blue)]/10 border-[var(--accent-blue)]'
                                    : 'bg-[var(--background)] border-[var(--card-border)] hover:border-[var(--accent-blue)]/50'
                            )}
                        >
                            <span
                                className={clsx(
                                    'text-sm font-medium',
                                    isSelected ? 'text-[var(--accent-blue)]' : 'text-[var(--foreground)]'
                                )}
                            >
                                {user.fullName}
                            </span>
                            <span className="text-xs text-[var(--text-muted)]">{user.authenticator}</span>
                        </button>
                    );
                })}
            </div>
        </div>
    );
}
