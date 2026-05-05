import React from 'react';
import { Plus } from 'lucide-react';
import type { ApiCard, ApiUserAccount } from '@/lib/api';

function formatTnd(value: number): string {
  return value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

interface MyCardsWidgetProps {
  cards?: ApiCard[];
  account?: ApiUserAccount;
}

export default function MyCardsWidget({ cards = [], account }: MyCardsWidgetProps) {
  const firstCard = cards[0];
  const balance = account?.balance ?? firstCard?.balanceOrLimit ?? 0;
  const maskedNumber = firstCard ? `**** **** **** ${firstCard.last4}` : null;
  const expiry = firstCard?.expiry ?? null;

  return (
    <div className="bg-card border border-border-card rounded-2xl p-6 flex-1 flex flex-col">
      <div className="flex justify-between items-center mb-6">
        <h3 className="text-base font-medium flex items-center gap-2">
          My Cards <span className="text-muted text-xs tracking-[2px] cursor-pointer">&lt; &gt;</span>
        </h3>
        <button className="bg-transparent border border-border-card text-muted py-1.5 px-3 rounded-full flex items-center gap-1.5 text-xs cursor-pointer transition-colors duration-300 hover:text-foreground hover:border-[#8A8B95]">
          <Plus className="w-3.5 h-3.5" />
          <span>Add</span>
        </button>
      </div>

      <div className="flex flex-col xl:flex-row gap-5 items-stretch h-full">
        {firstCard ? (
          <div className="flex-1 bg-gradient-to-br from-[#1c2763] to-[#3d52b9] rounded-xl p-5 relative overflow-hidden flex flex-col justify-between min-h-[130px] shadow-[0_10px_20px_rgba(61,82,185,0.2)]">
            <div className="absolute w-[150px] h-[150px] bg-[radial-gradient(circle,rgba(255,255,255,0.1)_0%,rgba(255,255,255,0)_70%)] -top-[50px] -right-[50px] rounded-full" />
            <div className="flex justify-between items-start relative z-10">
              <span className="text-xs text-[rgba(255,255,255,0.7)]">Balance</span>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="https://upload.wikimedia.org/wikipedia/commons/a/a4/Mastercard_2019_logo.svg" alt="Mastercard" width="40" />
            </div>
            <div className="text-2xl font-semibold my-2 relative z-10">TND {formatTnd(balance)}</div>
            <div className="flex justify-between text-xs text-[rgba(255,255,255,0.8)] relative z-10 font-mono tracking-wider">
              <span>{maskedNumber}</span>
              <span>{expiry}</span>
            </div>
          </div>
        ) : (
          <div className="flex-1 flex items-center justify-center min-h-[130px] text-muted text-sm border border-dashed border-border-card rounded-xl">
            No cards yet. Add a card to get started.
          </div>
        )}
      </div>
    </div>
  );
}
