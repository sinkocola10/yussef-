import React from 'react';
import { MoreHorizontal } from 'lucide-react';
import { LucideIcon } from 'lucide-react';

interface MetricCardProps {
    label: string;
    value: string;
    icon: LucideIcon;
}

export default function MetricCard({ label, value, icon: Icon }: MetricCardProps) {
    return (
        <div className="bg-card border border-border-card rounded-2xl p-6 flex-1 flex flex-col justify-between transition-all duration-300 hover:border-[rgba(139,161,255,0.3)] hover:-translate-y-1 hover:shadow-[0_8px_24px_rgba(0,0,0,0.2)]">
            <div className="w-10 h-10 rounded-xl border border-[#8A8B95] flex items-center justify-center mb-8">
                <Icon className="w-5 h-5 text-[#F09831]" />
            </div>

            <div className="flex flex-col gap-2">
                <div className="text-muted text-sm flex items-center justify-between">
                    <span>{label}</span>
                </div>
                <div className="text-[28px] font-semibold text-foreground">
                    {value}
                </div>
            </div>
        </div>
    );
}
