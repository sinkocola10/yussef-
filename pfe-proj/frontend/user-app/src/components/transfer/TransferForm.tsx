"use client";

import React, { useState, useEffect } from 'react';
import { CreditCard, SendHorizontal, Edit3, DollarSign, CheckCircle2 } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';
import { useAuth } from '@/contexts/AuthContext';
import clsx from 'clsx';
import { fetchMyAccount, createTransfer } from '@/lib/api';

interface TransferFormProps {
    recipientId: number | null;
    recipientDisplayName: string | null;
    onTransferSuccess?: () => void;
}

export default function TransferForm({
    recipientId,
    recipientDisplayName,
    onTransferSuccess,
}: TransferFormProps) {
    const { t } = useLanguage();
    const { token } = useAuth();
    const [amount, setAmount] = useState('');
    const [reference, setReference] = useState('');
    const [isSending, setIsSending] = useState(false);
    const [showSuccess, setShowSuccess] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [balance, setBalance] = useState<number | null>(null);

    const recipientName = recipientDisplayName ?? (recipientId ? 'Selected Beneficiary' : '');

    useEffect(() => {
        if (!token) return;
        fetchMyAccount(token)
            .then((acc) => setBalance(acc.balance))
            .catch(() => setBalance(null));
    }, [token]);

    const handleSend = (e: React.FormEvent) => {
        e.preventDefault();
        if (!amount || !recipientId || !token) return;
        const numAmount = parseFloat(amount);
        if (Number.isNaN(numAmount) || numAmount <= 0) {
            setError('Please enter a valid amount');
            return;
        }
        setError(null);
        setIsSending(true);
        createTransfer(token, {
            recipientUserId: recipientId,
            amount: numAmount,
            reference: reference.trim() || undefined,
        })
            .then(() => {
                setShowSuccess(true);
                setAmount('');
                setReference('');
                setTimeout(() => {
                    setShowSuccess(false);
                    onTransferSuccess?.();
                }, 3000);
            })
            .catch((err) => {
                setError(err instanceof Error ? err.message : 'Transfer failed');
            })
            .finally(() => setIsSending(false));
    };

    const balanceStr =
        balance != null
            ? `TND ${balance.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
            : '—';

    return (
        <div className="bg-[var(--card-bg)] border border-[var(--card-border)] rounded-2xl p-8 w-full h-full flex flex-col justify-between">
            <div>
                <div className="mb-8">
                    <h3 className="text-2xl font-medium mb-2">{t('transfer.title')}</h3>
                    <p className="text-[var(--text-muted)] text-sm">{t('transfer.subtitle')}</p>
                </div>

                <form onSubmit={handleSend} className="flex flex-col gap-6">

                    {/* Source Account */}
                    <div className="flex flex-col gap-2">
                        <label className="text-xs uppercase tracking-wider text-[var(--text-muted)] font-medium ml-1">
                            {t('transfer.form.sourceAccount')}
                        </label>
                        <div className="relative">
                            <div className="absolute left-4 top-1/2 -translate-y-1/2">
                                <CreditCard className="w-5 h-5 text-[var(--text-muted)]" />
                            </div>
                            <div className="w-full bg-[var(--background)] border border-[var(--card-border)] rounded-xl py-4 pl-12 pr-10 text-[var(--foreground)] text-sm">
                                Main Account ({balanceStr})
                            </div>
                        </div>
                    </div>

                    {/* Recipient */}
                    <div className="flex flex-col gap-2">
                        <label className="text-xs uppercase tracking-wider text-[var(--text-muted)] font-medium ml-1">
                            {t('transfer.form.recipient')}
                        </label>
                        <div className="relative">
                            <div className="absolute left-4 top-1/2 -translate-y-1/2">
                                <SendHorizontal className="w-5 h-5 text-[var(--text-muted)]" />
                            </div>
                            <input
                                type="text"
                                value={recipientName}
                                placeholder="Select from beneficiaries..."
                                readOnly
                                className="w-full bg-[var(--background)] border border-[var(--card-border)] rounded-xl py-4 pl-12 pr-4 text-[var(--foreground)] text-sm outline-none transition-colors opacity-80 cursor-not-allowed"
                            />
                        </div>
                    </div>

                    {/* Amount & Reference Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="flex flex-col gap-2">
                            <label className="text-xs uppercase tracking-wider text-[var(--text-muted)] font-medium ml-1">
                                {t('transfer.form.amount')}
                            </label>
                            <div className="relative">
                                <div className="absolute left-4 top-1/2 -translate-y-1/2">
                                    <DollarSign className="w-5 h-5 text-[var(--text-muted)]" />
                                </div>
                                <input
                                    type="number"
                                    step="0.001"
                                    min="0"
                                    value={amount}
                                    onChange={(e) => setAmount(e.target.value)}
                                    placeholder="0.00"
                                    required
                                    disabled={isSending || showSuccess}
                                    className="w-full bg-[var(--background)] border border-[var(--card-border)] rounded-xl py-4 pl-12 pr-4 text-[var(--foreground)] text-sm outline-none focus:border-[var(--accent-blue)] transition-colors"
                                />
                            </div>
                        </div>

                        <div className="flex flex-col gap-2">
                            <label className="text-xs uppercase tracking-wider text-[var(--text-muted)] font-medium ml-1">
                                {t('transfer.form.reference')}
                            </label>
                            <div className="relative">
                                <div className="absolute left-4 top-1/2 -translate-y-1/2">
                                    <Edit3 className="w-5 h-5 text-[var(--text-muted)]" />
                                </div>
                                <input
                                    type="text"
                                    value={reference}
                                    onChange={(e) => setReference(e.target.value)}
                                    placeholder="e.g. Rent payment"
                                    disabled={isSending || showSuccess}
                                    className="w-full bg-[var(--background)] border border-[var(--card-border)] rounded-xl py-4 pl-12 pr-4 text-[var(--foreground)] text-sm outline-none focus:border-[var(--accent-blue)] transition-colors"
                                />
                            </div>
                        </div>
                    </div>

                    {error && (
                        <div className="text-sm text-[var(--danger)]">{error}</div>
                    )}
                </form>
            </div>

            <div className="mt-8">
                <button
                    type="button"
                    onClick={handleSend}
                    disabled={!amount || !recipientId || isSending || showSuccess}
                    className={clsx(
                        'w-full py-4 rounded-xl font-bold font-sans text-base transition-all duration-300 flex items-center justify-center gap-2',
                        showSuccess
                            ? 'bg-[var(--success)] text-white border-none cursor-default shadow-lg shadow-[var(--success)]/20'
                            : isSending
                                ? 'bg-[var(--accent-blue)]/70 text-[var(--background)] border-none cursor-wait'
                                : amount && recipientId
                                    ? 'bg-[var(--accent-blue)] text-black border-none cursor-pointer hover:bg-[var(--accent-blue-hover)] shadow-xl shadow-[var(--accent-blue)]/20 transform hover:-translate-y-0.5'
                                    : 'bg-[var(--card-border)] text-[var(--text-muted)] border-none cursor-not-allowed'
                    )}
                >
                    {showSuccess ? (
                        <>
                            <CheckCircle2 className="w-6 h-6" />
                            Transfer Successful!
                        </>
                    ) : isSending ? (
                        'Processing securely...'
                    ) : (
                        t('transfer.form.submit')
                    )}
                </button>
            </div>
        </div>
    );
}
