"use client";

import React, { useState, useCallback } from 'react';
import BookAppointmentForm from '@/components/appointment/BookAppointmentForm';
import AppointmentList from '@/components/appointment/AppointmentList';
import { useLanguage } from '@/contexts/LanguageContext';

export default function AppointmentPage() {
    const { t } = useLanguage();
    const [refreshTrigger, setRefreshTrigger] = useState(0);

    const handleBooked = useCallback(() => {
        setRefreshTrigger((prev) => prev + 1);
    }, []);

    return (
        <div className="flex flex-col gap-6 w-full animate-in fade-in zoom-in-95 duration-500">
            {/* Header Content */}
            <div className="mb-2">
                <h2 className="text-2xl font-medium tracking-tight mb-1 text-foreground">{t('appointment.title')}</h2>
                <p className="text-sm text-muted">{t('appointment.subtitle')}</p>
            </div>

            {/* Split Grid Layout */}
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 w-full">

                {/* Left side: Booking Form (Takes 7 columns on XL) */}
                <div className="xl:col-span-7 flex flex-col">
                    <BookAppointmentForm onBooked={handleBooked} />
                </div>

                {/* Right side: Appointment List (Takes 5 columns on XL) */}
                <div className="xl:col-span-5 flex flex-col">
                    <AppointmentList refreshTrigger={refreshTrigger} />
                </div>

            </div>
        </div>
    );
}
