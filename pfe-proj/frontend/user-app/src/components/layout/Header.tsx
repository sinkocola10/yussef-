"use client";

import React, { useEffect, useState, useRef } from 'react';
import { Search, Sun, Moon, Bell, Globe, LayoutDashboard, ArrowLeftRight, ArrowRightLeft, TrendingUp, CreditCard, Calendar, PiggyBank, Settings, HelpCircle, Headphones } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';
import { useTheme } from 'next-themes';
import { useAuth } from '@/contexts/AuthContext';
import { useRouter } from 'next/navigation';

interface HeaderProps {
    title?: React.ReactNode;
}

function DefaultWelcomeTitle() {
    const { user } = useAuth();
    const displayName = user?.firstName?.trim() || user?.authenticator || "User";
    return <>Welcome <span className="text-[#F09831]">{displayName}</span> !</>;
}

const SEARCH_INDEX = [
    // Pages / Navigation
    { label: "Dashboard", desc: "Your financial overview", href: "/", icon: LayoutDashboard, category: "Pages" },
    { label: "Transactions", desc: "View your transaction history", href: "/transaction", icon: ArrowLeftRight, category: "Pages" },
    { label: "Transfer", desc: "Send money to someone", href: "/transfer", icon: ArrowRightLeft, category: "Pages" },
    { label: "Trading", desc: "Stocks and investments", href: "/trading", icon: TrendingUp, category: "Pages" },
    { label: "Credit", desc: "Loan applications and credit", href: "/credit", icon: CreditCard, category: "Pages" },
    { label: "Appointment", desc: "Book a branch appointment", href: "/appointment", icon: Calendar, category: "Pages" },
    { label: "Saving", desc: "Saving plans and goals", href: "/saving", icon: PiggyBank, category: "Pages" },
    { label: "Settings", desc: "Edit your profile", href: "/settings", icon: Settings, category: "Pages" },
    { label: "Get Help", desc: "FAQs, contacts and branches", href: "/get-help", icon: HelpCircle, category: "Pages" },
    { label: "Support", desc: "Emergency services and complaints", href: "/support", icon: Headphones, category: "Pages" },
    // Help & Support topics
    { label: "Block my card", desc: "Emergency card opposition", href: "/support", icon: Headphones, category: "Support" },
    { label: "Stolen card", desc: "Report and block a stolen card", href: "/support", icon: Headphones, category: "Support" },
    { label: "Lost checkbook", desc: "Opposition for stolen checkbook", href: "/support", icon: Headphones, category: "Support" },
    { label: "Unauthorized transaction", desc: "Dispute a payment", href: "/support", icon: Headphones, category: "Support" },
    { label: "Complaints", desc: "Three-tier complaint resolution", href: "/support", icon: Headphones, category: "Support" },
    { label: "Banking mediator", desc: "Independent mediation contact", href: "/support", icon: Headphones, category: "Support" },
    { label: "Attijari Up migration", desc: "Switch from Real Time to Attijari Up", href: "/get-help", icon: HelpCircle, category: "Help" },
    { label: "Account locked", desc: "Unlock after too many attempts", href: "/get-help", icon: HelpCircle, category: "Help" },
    { label: "DIMA TOUNSI", desc: "Support for Tunisians abroad", href: "/get-help", icon: HelpCircle, category: "Help" },
    { label: "Branch locator", desc: "Find your nearest branch or LSB", href: "/get-help", icon: HelpCircle, category: "Help" },
    { label: "Open account online", desc: "Webank — 100% online account", href: "/get-help", icon: HelpCircle, category: "Help" },
    { label: "Online consumer credit", desc: "DIGIGO digital loan application", href: "/get-help", icon: HelpCircle, category: "Help" },
    { label: "Contact hotline", desc: "71 111 300 — Customer center", href: "/get-help", icon: HelpCircle, category: "Help" },
    { label: "WhatsApp support", desc: "+216 31 399 155 for diaspora", href: "/get-help", icon: HelpCircle, category: "Help" },
    { label: "Book appointment", desc: "Schedule a branch visit", href: "/appointment", icon: Calendar, category: "Services" },
    { label: "Apply for loan", desc: "Start your credit application", href: "/credit", icon: CreditCard, category: "Services" },
    { label: "Add savings plan", desc: "Create a new saving goal", href: "/saving", icon: PiggyBank, category: "Services" },
    { label: "Send money", desc: "Quick transfer to a beneficiary", href: "/transfer", icon: ArrowRightLeft, category: "Services" },
];

export default function Header({ title }: HeaderProps) {
    const resolvedTitle = title ?? <DefaultWelcomeTitle />;
    const { language, setLanguage, t } = useLanguage();
    const { theme, setTheme } = useTheme();
    const { user } = useAuth();
    const router = useRouter();
    const [mounted, setMounted] = useState(false);
    const [query, setQuery] = useState('');
    const [showResults, setShowResults] = useState(false);
    const searchRef = useRef<HTMLDivElement>(null);

    useEffect(() => { setMounted(true); }, []);

    // Close on outside click
    useEffect(() => {
        function handleClick(e: MouseEvent) {
            if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
                setShowResults(false);
            }
        }
        document.addEventListener('mousedown', handleClick);
        return () => document.removeEventListener('mousedown', handleClick);
    }, []);

    const results = query.trim().length < 1 ? [] : SEARCH_INDEX.filter(item =>
        item.label.toLowerCase().includes(query.toLowerCase()) ||
        item.desc.toLowerCase().includes(query.toLowerCase()) ||
        item.category.toLowerCase().includes(query.toLowerCase())
    ).slice(0, 7);

    const toggleLanguage = () => setLanguage(language === 'en' ? 'fr' : 'en');

    return (
        <header className="flex flex-col lg:flex-row justify-between lg:items-center mb-8 gap-4 lg:gap-0">
            <div className="greeting">
                <h2 className="text-2xl font-medium">{resolvedTitle}</h2>
            </div>

            <div className="flex items-center gap-5 w-full lg:w-auto">
                {/* Search with dropdown */}
                <div ref={searchRef} className="relative w-full lg:w-[300px]">
                    <div className="flex items-center bg-card border border-border-card rounded-3xl py-2.5 px-4 gap-3 transition-colors duration-300 focus-within:border-[#F09831]">
                        <Search className="w-[18px] h-[18px] text-muted shrink-0" />
                        <input
                            type="text"
                            value={query}
                            onChange={e => { setQuery(e.target.value); setShowResults(true); }}
                            onFocus={() => setShowResults(true)}
                            placeholder={t('header.search')}
                            className="bg-transparent border-none outline-none text-foreground text-sm w-full placeholder:text-muted"
                        />
                        {query && (
                            <button onClick={() => { setQuery(''); setShowResults(false); }} className="text-muted hover:text-foreground text-xs shrink-0">✕</button>
                        )}
                    </div>

                    {showResults && results.length > 0 && (
                        <div className="absolute top-full mt-2 left-0 right-0 bg-card border border-border-card rounded-2xl shadow-2xl z-50 overflow-hidden">
                            {/* Group by category */}
                            {Array.from(new Set(results.map(r => r.category))).map(cat => (
                                <div key={cat}>
                                    <p className="text-[10px] font-bold text-muted uppercase tracking-widest px-4 py-2 bg-background/50 border-b border-border-card">{cat}</p>
                                    {results.filter(r => r.category === cat).map(item => {
                                        const Icon = item.icon;
                                        return (
                                            <button
                                                key={item.label + item.href}
                                                onClick={() => { router.push(item.href); setShowResults(false); setQuery(''); }}
                                                className="w-full flex items-center gap-3 px-4 py-3 hover:bg-background/60 transition-colors text-left border-b border-border-card last:border-0"
                                            >
                                                <div className="w-8 h-8 rounded-lg bg-[rgba(240,152,49,0.1)] flex items-center justify-center shrink-0">
                                                    <Icon className="w-4 h-4 text-[#F09831]" />
                                                </div>
                                                <div className="min-w-0">
                                                    <p className="text-sm font-medium text-foreground">{item.label}</p>
                                                    <p className="text-xs text-muted truncate">{item.desc}</p>
                                                </div>
                                            </button>
                                        );
                                    })}
                                </div>
                            ))}
                        </div>
                    )}

                    {showResults && query.trim().length >= 1 && results.length === 0 && (
                        <div className="absolute top-full mt-2 left-0 right-0 bg-card border border-border-card rounded-2xl shadow-2xl z-50 px-4 py-6 text-center">
                            <p className="text-sm text-muted">No results for <strong className="text-foreground">"{query}"</strong></p>
                            <p className="text-xs text-muted mt-1">Try searching for a page, service, or help topic.</p>
                        </div>
                    )}
                </div>

                <button onClick={toggleLanguage} className="flex items-center gap-2 bg-card border border-border-card rounded-3xl py-2 px-3 text-muted cursor-pointer transition-colors duration-300 hover:text-foreground">
                    <Globe className="w-[18px] h-[18px]" />
                    <span className="text-sm font-medium uppercase">{language}</span>
                </button>

                <button onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')} className="bg-transparent border-none text-muted cursor-pointer relative flex flex-shrink-0 items-center justify-center transition-colors duration-300 hover:text-foreground">
                    {mounted ? (theme === 'dark' ? <Sun className="w-[22px] h-[22px]" /> : <Moon className="w-[22px] h-[22px]" />) : <Sun className="w-[22px] h-[22px]" />}
                </button>

                <button className="bg-transparent border-none text-muted cursor-pointer relative flex flex-shrink-0 items-center justify-center transition-colors duration-300 hover:text-foreground">
                    <Bell className="w-[22px] h-[22px]" />
                    <span className="absolute top-0 right-0 w-2 h-2 bg-white rounded-full"></span>
                </button>

                <div className="w-10 h-10 rounded-full overflow-hidden shrink-0 cursor-pointer ml-1">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={user?.profilePicture || `https://ui-avatars.com/api/?name=${user?.firstName || 'User'}+${user?.lastName || ''}&background=8BA1FF&color=fff&size=150`} alt="User Profile" className="w-full h-full object-cover" />
                </div>
            </div>
        </header>
    );
}
