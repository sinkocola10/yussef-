"use client";

import React from 'react';
import dynamic from 'next/dynamic';
import TradingChatbot from './TradingChatbot';

// Import widgets dynamically to avoid Server-Side Rendering (SSR) issues since they rely on the `window` object.
const AdvancedRealTimeChart = dynamic(
    () => import('react-ts-tradingview-widgets').then((w) => w.AdvancedRealTimeChart),
    { ssr: false }
);

const TickerTape = dynamic(
    () => import('react-ts-tradingview-widgets').then((w) => w.TickerTape),
    { ssr: false }
);

const MarketOverview = dynamic(
    () => import('react-ts-tradingview-widgets').then((w) => w.MarketOverview),
    { ssr: false }
);

export default function TradingWidgets() {
    return (
        <div className="flex flex-col gap-6 w-full h-[calc(100vh-140px)]">
            {/* Ticker Tape widget spanning the top */}
            <div className="w-full shrink-0 h-[46px] rounded-xl overflow-hidden border border-border-card">
                <TickerTape
                    colorTheme="dark"
                    displayMode="regular"
                    symbols={[
                        { "proName": "FOREXCOM:SPXUSD", "title": "S&P 500" },
                        { "proName": "FOREXCOM:NSXUSD", "title": "US 100" },
                        { "proName": "FX_IDC:EURUSD", "title": "EUR/USD" },
                        { "proName": "BITSTAMP:BTCUSD", "title": "Bitcoin" },
                        { "proName": "BITSTAMP:ETHUSD", "title": "Ethereum" },
                        { "proName": "AAPL", "title": "Apple" },
                        { "proName": "TSLA", "title": "Tesla" }
                    ]}
                />
            </div>



            {/* Main Content Area */}
            <div className="flex flex-col xl:flex-row gap-6 h-full flex-1 min-h-0">

                {/* Advanced Chart takes up the majority */}
                <div className="flex-[0.75] bg-card rounded-2xl border border-border-card overflow-hidden min-h-[500px] h-full">
                    <AdvancedRealTimeChart
                        theme="dark"
                        autosize
                        symbol="NASDAQ:AAPL"
                        locale="fr"
                        timezone="Europe/Paris"
                        hide_side_toolbar={false}
                        allow_symbol_change={true}
                    />
                </div>

                {/* AI Chatbot Sidebar */}
                <div className="flex-[0.30] h-full min-h-[500px]">
                    <TradingChatbot />
                </div>
            </div>

        </div>
    );
}
