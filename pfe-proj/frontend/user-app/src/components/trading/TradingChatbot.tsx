"use client";

import React, { useState, useRef, useEffect } from 'react';
import { Send, Bot, User, Loader2 } from 'lucide-react';

interface Message {
    id: string;
    text: string;
    sender: 'user' | 'ai';
    timestamp: Date;
}

const INITIAL_MESSAGE: Message = {
    id: 'msg-init',
    text: "Hello! I'm your Attijari AI Trading Assistant. How can I help you analyze the markets today?",
    sender: 'ai',
    timestamp: new Date(),
};

const DUMMY_RESPONSES = [
    "Based on current moving averages, AAPL is showing strong support at $170. Wait for a breakout confirmation before taking a long position.",
    "The MACD indicator for EUR/USD crossed the signal line downwards recently, which may suggest a bearish short-term trend.",
    "Remember that tech stocks are highly sensitive to interest rate changes right now. Consider diversifying your portfolio.",
    "I'm analyzing the 24h volume for Bitcoin... It seems accumulation is happening. This is a speculative asset, so manage your risk accordingly (max 2% portfolio).",
    "It's generally recommended not to fight the trend. If the RSI is above 70, the asset might be overbought.",
    "Disclamer: I am an AI assistant and not a licensed financial advisor. Please perform your own due diligence before executing any trades."
];

export default function TradingChatbot() {
    const [messages, setMessages] = useState<Message[]>([INITIAL_MESSAGE]);
    const [inputValue, setInputValue] = useState('');
    const [isTyping, setIsTyping] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    // Auto-scroll to bottom when new messages arrive
    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages, isTyping]);

    const handleSendMessage = (e?: React.FormEvent) => {
        e?.preventDefault();

        if (!inputValue.trim()) return;

        // Add user message
        const newUserMessage: Message = {
            id: `msg-${Date.now()}`,
            text: inputValue,
            sender: 'user',
            timestamp: new Date(),
        };

        setMessages((prev) => [...prev, newUserMessage]);
        setInputValue('');
        setIsTyping(true);

        // Simulate AI thinking and responding
        setTimeout(() => {
            const randomResponse = DUMMY_RESPONSES[Math.floor(Math.random() * DUMMY_RESPONSES.length)];

            const newAiMessage: Message = {
                id: `msg-${Date.now() + 1}`,
                text: randomResponse,
                sender: 'ai',
                timestamp: new Date(),
            };

            setMessages((prev) => [...prev, newAiMessage]);
            setIsTyping(false);
        }, 1500 + Math.random() * 2000); // 1.5s to 3.5s delay
    };

    return (
        <div className="flex flex-col h-full bg-card rounded-2xl border border-border-card overflow-hidden min-w-[300px]">
            {/* Chatbot Header */}
            <div className="flex items-center gap-3 p-4 border-b border-border-card bg-[rgba(240,152,49,0.05)] shrink-0">
                <div className="w-10 h-10 rounded-full flex items-center justify-center shrink-0 overflow-hidden">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src="/bot-logo.png" alt="Bot Logo" className="w-full h-full object-cover" />
                </div>
                <div>
                    <h3 className="text-foreground font-medium text-[15px]">Attijari AI Advisor</h3>
                    <p className="text-xs text-[#F09831]">Online | Trading Analyst</p>
                </div>
            </div>

            {/* Messages Area */}
            <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-4 scrollbar-hide">
                {messages.map((msg) => (
                    <div
                        key={msg.id}
                        className={`flex gap-3 max-w-[85%] ${msg.sender === 'user' ? 'ml-auto flex-row-reverse' : ''}`}
                    >
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 overflow-hidden ${msg.sender === 'user'
                            ? 'bg-[#212128] text-foreground'
                            : ''
                            }`}>
                            {msg.sender === 'user' ? <User className="w-4 h-4" /> : /* eslint-disable-next-line @next/next/no-img-element */ <img src="/bot-logo.png" alt="Bot" className="w-full h-full object-cover" />}
                        </div>

                        <div className={`flex flex-col gap-1 ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}>
                            <div className={`p-3 rounded-2xl text-[13px] leading-relaxed ${msg.sender === 'user'
                                ? 'bg-[#F09831] text-[#0B0B0E] rounded-tr-sm font-medium'
                                : 'bg-[#212128] text-[#E0E0E0] rounded-tl-sm'
                                }`}>
                                {msg.text}
                            </div>
                            <span className="text-[10px] text-muted px-1">
                                {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </span>
                        </div>
                    </div>
                ))}

                {/* Typing Indicator */}
                {isTyping && (
                    <div className="flex gap-3 max-w-[85%]">
                        <div className="w-8 h-8 rounded-full flex items-center justify-center shrink-0 overflow-hidden">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img src="/bot-logo.png" alt="Bot" className="w-full h-full object-cover" />
                        </div>
                        <div className="p-3 rounded-2xl rounded-tl-sm bg-[#212128] flex items-center gap-2">
                            <Loader2 className="w-4 h-4 text-[#F09831] animate-spin" />
                            <span className="text-xs text-muted">AI is analyzing...</span>
                        </div>
                    </div>
                )}
                <div ref={messagesEndRef} />
            </div>

            {/* Input Area */}
            <form
                onSubmit={handleSendMessage}
                className="p-4 border-t border-border-card bg-background flex gap-3 shrink-0"
            >
                <input
                    type="text"
                    value={inputValue}
                    onChange={(e) => setInputValue(e.target.value)}
                    placeholder="Ask about AAPL, Forex trends, RSI..."
                    disabled={isTyping}
                    className="flex-1 bg-card border border-border-card rounded-xl px-4 py-3 text-sm text-foreground placeholder:text-muted outline-none focus:border-[#F09831] transition-colors disabled:opacity-50"
                />
                <button
                    type="submit"
                    disabled={!inputValue.trim() || isTyping}
                    className="w-[46px] h-[46px] rounded-xl bg-[#F09831] text-[#0B0B0E] flex items-center justify-center shrink-0 transition-all hover:bg-white disabled:opacity-50 disabled:hover:bg-[#F09831] disabled:cursor-not-allowed"
                >
                    <Send className="w-5 h-5 ml-1" />
                </button>
            </form>
        </div>
    );
}
