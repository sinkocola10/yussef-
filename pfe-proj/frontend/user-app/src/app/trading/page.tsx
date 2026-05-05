"use client";

import React from 'react';
import TradingWidgets from '@/components/trading/TradingWidgets';
import { useLanguage } from '@/contexts/LanguageContext';

export default function TradingPage() {
    const { t } = useLanguage();

    return (
        <div className="flex flex-col w-full h-full pb-8">
            <div className="flex items-center justify-between mb-6">
                <h1 className="text-2xl font-semibold text-foreground">{t('sidebar.trading')}</h1>
            </div>

            <TradingWidgets />
        </div>
    );
}
