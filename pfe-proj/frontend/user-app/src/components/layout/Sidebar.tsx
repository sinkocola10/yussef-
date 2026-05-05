"use client";

import React from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
    LayoutDashboard,
    ArrowLeftRight,
    ArrowRightLeft,
    TrendingUp,
    CreditCard,
    Calendar,
    PiggyBank,
    Settings,
    HelpCircle,
    Headphones,
    LogOut
} from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';
import { useAuth } from '@/contexts/AuthContext';

export default function Sidebar() {
    const pathname = usePathname();
    const router = useRouter();
    const { t } = useLanguage();
    const { logout } = useAuth();

    const handleLogout = () => {
        logout();
        router.replace('/login');
    };

    const mainNavLinks = [
        { name: t('sidebar.dashboard'), href: '/', icon: LayoutDashboard },
        { name: t('sidebar.transaction'), href: '/transaction', icon: ArrowLeftRight },
        { name: t('sidebar.transfer'), href: '/transfer', icon: ArrowRightLeft },
        { name: t('sidebar.trading'), href: '/trading', icon: TrendingUp },
        { name: t('sidebar.credit'), href: '/credit', icon: CreditCard },
        { name: t('sidebar.appointment'), href: '/appointment', icon: Calendar },
        { name: t('sidebar.saving'), href: '/saving', icon: PiggyBank },
    ];

    const footerNavLinks = [
        { name: t('sidebar.settings'), href: '/settings', icon: Settings },
        { name: t('sidebar.getHelp'), href: '/get-help', icon: HelpCircle },
        { name: t('sidebar.support'), href: '/support', icon: Headphones },
    ];

    return (
        <aside className="glass-sidebar w-full md:w-[250px] bg-background border-b md:border-b-0 md:border-r border-border-card flex flex-row md:flex-col justify-between py-4 px-4 md:py-8 md:px-0 shrink-0 h-auto md:h-screen sticky top-0 md:relative z-20">
            <div className="flex w-full md:w-auto items-center justify-between md:flex-col md:items-stretch gap-4 md:gap-0">
                <div className="flex items-center gap-3 md:px-8 md:mb-10">
                    <div className="w-14 h-14 rounded-md flex items-center justify-center shrink-0 relative overflow-hidden">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src="/logo.png" alt="Attijari Bank Logo" className="w-full h-full object-contain drop-shadow-lg" />
                    </div>
                    <h1 className="text-xl font-semibold text-foreground tracking-tight hidden md:block">Attijari Bank</h1>
                </div>

                <nav className="flex-1 overflow-x-auto md:overflow-visible">
                    <ul className="flex flex-row md:flex-col gap-2 md:px-4 list-none m-0 p-0">
                        {mainNavLinks.map((link) => {
                            const Icon = link.icon;
                            const isActive = pathname === link.href;

                            return (
                                <li key={link.name}>
                                    <Link
                                        href={link.href}
                                        className={`flex items-center gap-4 py-3 px-4 rounded-xl text-[15px] font-medium transition-colors duration-300 ${isActive
                                            ? 'text-[#F09831] bg-[rgba(240,152,49,0.1)]'
                                            : 'text-muted hover:text-foreground hover:bg-card'
                                            }`}
                                    >
                                        <Icon className="w-5 h-5 shrink-0" />
                                        <span className="hidden md:inline">{link.name}</span>
                                    </Link>
                                </li>
                            );
                        })}
                    </ul>
                </nav>
            </div>

            <div className="hidden md:flex flex-col gap-6">
                <nav>
                    <ul className="flex flex-col gap-2 px-4 list-none m-0 p-0">
                        {footerNavLinks.map((link) => {
                            const Icon = link.icon;
                            const isActive = pathname === link.href;

                            return (
                                <li key={link.name}>
                                    <Link
                                        href={link.href}
                                        className={`flex items-center gap-4 py-3 px-4 rounded-xl text-[15px] font-medium transition-colors duration-300 ${isActive
                                            ? 'text-[#8BA1FF] bg-[rgba(139,161,255,0.1)]'
                                            : 'text-muted hover:text-foreground hover:bg-card'
                                            }`}
                                    >
                                        <Icon className="w-5 h-5 shrink-0" />
                                        <span>{link.name}</span>
                                    </Link>
                                </li>
                            );
                        })}
                    </ul>
                </nav>

                <button type="button" onClick={handleLogout} className="flex items-center gap-4 py-3 px-4 mx-4 rounded-xl text-[15px] font-medium text-[#F09831] transition-colors duration-300 hover:opacity-80 appearance-none bg-transparent border-none cursor-pointer text-left w-full">
                    <LogOut className="w-5 h-5 shrink-0" />
                    <span>{t('sidebar.logOut')}</span>
                </button>
            </div>
        </aside>
    );
}
