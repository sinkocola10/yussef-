"use client";

import React, { useState } from 'react';
import TransferForm from '@/components/transfer/TransferForm';
import BeneficiariesList from '@/components/transfer/BeneficiariesList';
import RecentTransfers from '@/components/transfer/RecentTransfers';

export default function TransferPage() {
    const [selectedRecipientId, setSelectedRecipientId] = useState<number | null>(null);
    const [selectedRecipientName, setSelectedRecipientName] = useState<string | null>(null);
    const [recentTransfersKey, setRecentTransfersKey] = useState(0);

    const handleSelectBeneficiary = (id: number, fullName: string) => {
        setSelectedRecipientId(id);
        setSelectedRecipientName(fullName);
    };

    const handleTransferSuccess = () => {
        setRecentTransfersKey((k) => k + 1);
    };

    return (
        <div className="flex flex-col gap-6 w-full animate-in fade-in zoom-in-95 duration-500 h-full">

            <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 w-full h-full pb-6">

                <div className="xl:col-span-7 flex flex-col min-h-[550px]">
                    <TransferForm
                        recipientId={selectedRecipientId}
                        recipientDisplayName={selectedRecipientName}
                        onTransferSuccess={handleTransferSuccess}
                    />
                </div>

                <div className="xl:col-span-5 flex flex-col gap-6 min-h-[550px]">

                    <div className="flex-1 min-h-[200px]">
                        <BeneficiariesList
                            selectedId={selectedRecipientId}
                            onSelect={handleSelectBeneficiary}
                        />
                    </div>

                    <div className="flex-[1.5] min-h-[300px]">
                        <RecentTransfers key={recentTransfersKey} />
                    </div>

                </div>

            </div>
        </div>
    );
}
