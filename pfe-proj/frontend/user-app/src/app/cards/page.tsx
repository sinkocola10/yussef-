import React from 'react';
import { Plus, Eye, Lock, Snowflake, RefreshCw, Settings2, Trash2 } from 'lucide-react';

export default function CardsPage() {
    return (
        <div className="flex flex-col gap-6 w-full">
            {/* Top Actions */}
            <div className="flex justify-end mb-6">
                <button className="bg-[#8BA1FF] text-[#0B0B0E] border-none py-3 px-6 rounded-xl font-semibold text-sm flex items-center gap-2 cursor-pointer transition-colors hover:bg-white">
                    <Plus className="w-5 h-5" /> Issue New Card
                </button>
            </div>

            {/* Cards Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">

                {/* Physical Card */}
                <div className="bg-card border border-border-card rounded-2xl p-6 flex flex-col">
                    <div className="flex justify-between items-center mb-6">
                        <h3 className="text-base font-medium">Physical Card</h3>
                        <span className="text-xs py-1 px-3 rounded-full font-medium bg-[rgba(34,197,94,0.1)] text-[#22C55E]">Active</span>
                    </div>

                    <div className="bg-gradient-to-br from-[#1c2763] to-[#3d52b9] rounded-xl p-5 relative overflow-hidden flex flex-col justify-between min-h-[130px] mb-6 shadow-[0_10px_20px_rgba(61,82,185,0.2)]">
                        <div className="absolute w-[150px] h-[150px] bg-[radial-gradient(circle,rgba(255,255,255,0.1)_0%,rgba(255,255,255,0)_70%)] -top-[50px] -right-[50px] rounded-full"></div>
                        <div className="flex justify-between items-start relative z-10">
                            <span className="text-xs text-[rgba(255,255,255,0.7)]">Current Balance</span>
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img src="https://upload.wikimedia.org/wikipedia/commons/a/a4/Mastercard_2019_logo.svg" alt="Mastercard" width="40" />
                        </div>
                        <div className="text-2xl font-semibold my-2 relative z-10">$5,750.20</div>
                        <div className="flex justify-between text-xs text-[rgba(255,255,255,0.8)] relative z-10 font-mono">
                            <span>5282 3456 7890 1289</span>
                            <span>09/25</span>
                        </div>
                    </div>

                    <div className="flex flex-col gap-3 mt-auto">
                        <div className="flex items-center gap-4 p-3 bg-background rounded-xl cursor-pointer transition-colors border border-transparent hover:bg-[#212128] hover:border-[rgba(255,255,255,0.1)]">
                            <div className="w-9 h-9 bg-card rounded-lg flex items-center justify-center text-foreground"><Eye className="w-[18px] h-[18px]" /></div>
                            <span className="text-sm flex-1">Show Card Details</span>
                        </div>

                        <div className="flex items-center gap-4 p-3 bg-background rounded-xl cursor-pointer transition-colors border border-transparent hover:bg-[#212128] hover:border-[rgba(255,255,255,0.1)]">
                            <div className="w-9 h-9 bg-card rounded-lg flex items-center justify-center text-foreground"><Lock className="w-[18px] h-[18px]" /></div>
                            <span className="text-sm flex-1">Change PIN</span>
                        </div>

                        <div className="flex items-center gap-4 p-3 bg-background rounded-xl cursor-pointer transition-colors border border-transparent hover:bg-[#212128] hover:border-[rgba(255,255,255,0.1)] group">
                            <div className="w-9 h-9 bg-card rounded-lg flex items-center justify-center text-foreground group-hover:text-[#EF4444]"><Snowflake className="w-[18px] h-[18px]" /></div>
                            <span className="text-sm flex-1 group-hover:text-[#EF4444]">Freeze Card</span>
                            {/* Custom CSS Toggle could go here, omitting for layout simplicity */}
                        </div>
                    </div>
                </div>

                {/* Virtual Card */}
                <div className="bg-card border border-border-card rounded-2xl p-6 flex flex-col">
                    <div className="flex justify-between items-center mb-6">
                        <h3 className="text-base font-medium">Virtual Card</h3>
                        <span className="text-xs py-1 px-3 rounded-full font-medium bg-[rgba(34,197,94,0.1)] text-[#22C55E]">Active</span>
                    </div>

                    <div className="bg-gradient-to-br from-[#1f1f26] to-[#2a2a35] rounded-xl p-5 relative overflow-hidden flex flex-col justify-between min-h-[130px] mb-6 shadow-[0_10px_20px_rgba(0,0,0,0.2)]">
                        <div className="flex justify-between items-start relative z-10">
                            <span className="text-xs text-[rgba(255,255,255,0.7)]">Available Limit</span>
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img src="https://upload.wikimedia.org/wikipedia/commons/2/2a/Visa_2014_logo_detail.svg" alt="Visa" width="40" />
                        </div>
                        <div className="text-2xl font-semibold my-2 relative z-10">$2,000.00</div>
                        <div className="flex justify-between text-xs text-[rgba(255,255,255,0.8)] relative z-10 font-mono">
                            <span>4111 2222 3333 4444</span>
                            <span>12/26</span>
                        </div>
                    </div>

                    <div className="flex flex-col gap-3 mt-auto">
                        <div className="flex items-center gap-4 p-3 bg-background rounded-xl cursor-pointer transition-colors border border-transparent hover:bg-[#212128] hover:border-[rgba(255,255,255,0.1)]">
                            <div className="w-9 h-9 bg-card rounded-lg flex items-center justify-center text-foreground"><RefreshCw className="w-[18px] h-[18px]" /></div>
                            <span className="text-sm flex-1">Regenerate CVV</span>
                        </div>

                        <div className="flex items-center gap-4 p-3 bg-background rounded-xl cursor-pointer transition-colors border border-transparent hover:bg-[#212128] hover:border-[rgba(255,255,255,0.1)]">
                            <div className="w-9 h-9 bg-card rounded-lg flex items-center justify-center text-foreground"><Settings2 className="w-[18px] h-[18px]" /></div>
                            <span className="text-sm flex-1">Set Spending Limit</span>
                        </div>

                        <div className="flex items-center gap-4 p-3 bg-background rounded-xl cursor-pointer transition-colors border border-transparent hover:bg-[#212128] hover:border-[rgba(255,255,255,0.1)] group">
                            <div className="w-9 h-9 bg-card rounded-lg flex items-center justify-center text-foreground group-hover:text-[#EF4444]"><Trash2 className="w-[18px] h-[18px]" /></div>
                            <span className="text-sm flex-1 group-hover:text-[#EF4444]">Delete Card</span>
                        </div>
                    </div>
                </div>

                {/* Add Card Placeholder */}
                <div className="border-2 border-dashed border-border-card rounded-2xl p-6 flex flex-col items-center justify-center text-center cursor-pointer transition-colors hover:border-[#8BA1FF] hover:bg-[rgba(139,161,255,0.05)] min-h-[400px]">
                    <div className="w-16 h-16 bg-card rounded-full flex items-center justify-center text-[#8BA1FF] mb-4">
                        <Plus className="w-8 h-8" />
                    </div>
                    <h3 className="text-lg font-medium mb-2">Create Virtual Card</h3>
                    <p className="text-muted text-sm mb-6 max-w-[80%]">Generate a new secure virtual card for online shopping instantly.</p>
                    <button className="bg-transparent border border-[#8BA1FF] text-[#8BA1FF] py-2.5 px-5 rounded-xl font-medium transition-colors hover:bg-[#8BA1FF] hover:text-[#0B0B0E]">
                        Create Now
                    </button>
                </div>

            </div>
        </div>
    );
}
