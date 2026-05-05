"use client";

import React, { useEffect, useState } from 'react';
import TransactionsTable from '@/components/dashboard/TransactionsTable';
import { useAuth } from '@/contexts/AuthContext';
import {
  fetchMyCards,
  fetchMyTransactions,
  type ApiCard,
  type ApiAccountTransaction,
} from '@/lib/api';

export default function TransactionsPage() {
  const { token } = useAuth();
  const [transactions, setTransactions] = useState<ApiAccountTransaction[]>([]);
  const [cards, setCards] = useState<ApiCard[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!token) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    Promise.all([fetchMyTransactions(token), fetchMyCards(token)])
      .then(([txList, cardList]) => {
        setTransactions(txList);
        setCards(cardList);
      })
      .catch((err) =>
        setError(err instanceof Error ? err.message : 'Failed to load transactions')
      )
      .finally(() => setLoading(false));
  }, [token]);

  if (loading) {
    return (
      <div className="flex flex-col gap-6 w-full h-full">
        <div className="bg-card border border-border-card rounded-2xl p-6 min-h-[400px] flex flex-col">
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
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col gap-6 w-full h-full">
        <div className="bg-card border border-border-card rounded-2xl p-6 text-center text-muted">
          {error}
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6 w-full h-full">
      <TransactionsTable transactions={transactions} cards={cards} />
    </div>
  );
}
