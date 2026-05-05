"use client";

import React, { useState, useEffect } from 'react';
import { Plus, ChevronRight, CheckCircle2 } from 'lucide-react';
import clsx from 'clsx';
import { useAuth } from '@/contexts/AuthContext';
import { searchBeneficiaries, createTransfer, type ApiBeneficiarySearchResult } from '@/lib/api';

function BeneficiaryAvatar({ name }: { name: string }) {
  const initial = (name || '?').charAt(0).toUpperCase();
  return (
    <div className="w-12 h-12 rounded-full bg-[#F09831]/20 text-[#F09831] flex items-center justify-center font-semibold text-lg border-2 border-transparent">
      {initial}
    </div>
  );
}

export default function QuickTransfer() {
  const { token } = useAuth();
  const [beneficiaries, setBeneficiaries] = useState<ApiBeneficiarySearchResult[]>([]);
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [selectedUserId, setSelectedUserId] = useState<number | null>(null);
  const [isSending, setIsSending] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [successToName, setSuccessToName] = useState<string>('');
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [loadingBeneficiaries, setLoadingBeneficiaries] = useState(false);

  useEffect(() => {
    if (!token) return;
    let cancelled = false;
    setLoadingBeneficiaries(true);
    searchBeneficiaries(token, searchQuery.trim())
      .then((list) => {
        if (cancelled) return;
        setBeneficiaries(list);
        setSelectedUserId((prev) => {
          if (list.length === 0) return null;
          if (prev != null && list.some((b) => b.id === prev)) return prev;
          return list[0].id;
        });
      })
      .catch(() => {
        if (!cancelled) setBeneficiaries([]);
      })
      .finally(() => {
        if (!cancelled) setLoadingBeneficiaries(false);
      });
    return () => { cancelled = true; };
  }, [token, searchQuery]);

  const handleSend = async () => {
    const numAmount = Number(amount);
    if (!token || !amount || numAmount <= 0 || selectedUserId == null) return;

    setError(null);
    setIsSending(true);
    try {
      await createTransfer(token, {
        recipientUserId: selectedUserId,
        amount: numAmount,
        reference: description.trim() || undefined,
      });
      const toName = beneficiaries.find((b) => b.id === selectedUserId)?.fullName ?? 'Recipient';
      setSuccessToName(toName);
      setShowSuccess(true);
      setAmount('');
      setDescription('');
      setTimeout(() => {
        setShowSuccess(false);
      }, 3000);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Transfer failed');
    } finally {
      setIsSending(false);
    }
  };

  const selectedUser = beneficiaries.find((b) => b.id === selectedUserId);
  const canSend = amount && Number(amount) > 0 && selectedUserId != null && !isSending && !showSuccess;

  return (
    <div className="bg-card border border-border-card rounded-2xl flex-[0.8] p-6 flex flex-col min-w-[300px]">
      <div className="flex justify-between items-center mb-6">
        <h3 className="text-base font-medium">Quick Money Transfer</h3>
      </div>

      <div className="mb-3">
        <input
          type="text"
          placeholder="Search beneficiary..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full bg-background border border-border-card p-2 px-3 rounded-lg text-foreground text-sm outline-none focus:border-[#F09831] placeholder:text-muted"
        />
      </div>

      <div className="flex items-center gap-3 mb-6 overflow-x-auto pb-2 scrollbar-hide">
        {loadingBeneficiaries ? (
          <span className="text-sm text-muted">Loading...</span>
        ) : beneficiaries.length === 0 ? (
          <span className="text-sm text-muted">No beneficiaries found. Search by name or ID.</span>
        ) : (
          beneficiaries.map((user) => {
            const isSelected = user.id === selectedUserId;
            return (
              <div
                key={user.id}
                onClick={() => setSelectedUserId(user.id)}
                className={clsx(
                  'flex flex-col items-center gap-2 shrink-0 cursor-pointer transition-all duration-300',
                  isSelected ? 'opacity-100 scale-105' : 'opacity-60 hover:opacity-100'
                )}
              >
                <div
                  className={clsx(
                    'rounded-full border-2 transition-colors',
                    isSelected ? 'border-[#F09831]' : 'border-transparent'
                  )}
                >
                  <BeneficiaryAvatar name={user.fullName} />
                </div>
                <span
                  className={clsx(
                    'text-xs max-w-[72px] truncate text-center',
                    isSelected ? 'text-[#F09831] font-medium' : 'text-muted'
                  )}
                >
                  {user.fullName}
                </span>
              </div>
            );
          })
        )}

        <div className="flex flex-col items-center gap-2 shrink-0 opacity-60 hover:opacity-100 transition-opacity">
          <button
            type="button"
            onClick={() => setSearchQuery('')}
            className="w-12 h-12 rounded-full border border-dashed border-[#8A8B95] flex items-center justify-center cursor-pointer transition-colors duration-300 hover:border-white hover:text-[#F09831] bg-transparent text-muted"
          >
            <Plus className="w-5 h-5" />
          </button>
          <span className="text-xs text-muted">Reset</span>
        </div>

        <button
          type="button"
          className="w-8 h-8 rounded-full bg-transparent border-none text-muted flex items-center justify-center cursor-pointer ml-auto hover:text-foreground transition-colors shrink-0"
          aria-label="Scroll"
        >
          <ChevronRight className="w-5 h-5" />
        </button>
      </div>

      <div className="flex flex-col gap-4 mt-auto">
        <input
          type="number"
          min="0.01"
          step="0.01"
          placeholder="Enter amount (TND)"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          disabled={isSending || showSuccess}
          className="bg-background border border-border-card p-3.5 px-4 rounded-xl text-foreground font-sans text-sm outline-none transition-colors duration-300 focus:border-[#F09831] placeholder:text-muted disabled:opacity-50"
        />
        <input
          type="text"
          placeholder="Description (Optional)"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          disabled={isSending || showSuccess}
          className="bg-background border border-border-card p-3.5 px-4 rounded-xl text-foreground font-sans text-sm outline-none transition-colors duration-300 focus:border-[#F09831] placeholder:text-muted disabled:opacity-50"
        />

        {error && (
          <p className="text-sm text-red-500" role="alert">
            {error}
          </p>
        )}

        <button
          type="button"
          onClick={handleSend}
          disabled={!canSend}
          className={clsx(
            'py-3.5 rounded-xl font-bold font-sans text-[15px] transition-all duration-300 flex items-center justify-center gap-2',
            showSuccess
              ? 'bg-success text-white border-none cursor-default'
              : isSending
                ? 'bg-[#F09831]/70 text-[#0B0B0E] border-none cursor-wait'
                : canSend
                  ? 'bg-[#F09831] text-[#0B0B0E] border-none cursor-pointer hover:bg-[#F3B05F] shadow-lg shadow-[#F09831]/20'
                  : 'bg-border-card text-muted border-none cursor-not-allowed'
          )}
        >
          {showSuccess ? (
            <>
              <CheckCircle2 className="w-5 h-5" />
              Sent to {successToName}!
            </>
          ) : isSending ? (
            'Processing...'
          ) : (
            'Send Money'
          )}
        </button>
      </div>
    </div>
  );
}
