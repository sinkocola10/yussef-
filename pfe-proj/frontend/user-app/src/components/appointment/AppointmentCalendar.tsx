"use client";

import React, { useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import clsx from 'clsx';
import { useLanguage } from '@/contexts/LanguageContext';

type DayStatus = 'available' | 'holiday' | 'past';

interface AppointmentCalendarProps {
    selectedDate: string;
    onSelectDate: (date: string) => void;
}

export default function AppointmentCalendar({ selectedDate, onSelectDate }: AppointmentCalendarProps) {
    const { language } = useLanguage();
    // Start with the current month/year
    const currentDate = new Date();
    const [currentMonth, setCurrentMonth] = useState(currentDate.getMonth());
    const [currentYear, setCurrentYear] = useState(currentDate.getFullYear());

    const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
    const firstDayOfMonth = new Date(currentYear, currentMonth, 1).getDay();

    const monthNamesEn = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
    const monthNamesFr = ["Janvier", "Février", "Mars", "Avril", "Mai", "Juin", "Juillet", "Août", "Septembre", "Octobre", "Novembre", "Décembre"];

    const dayNamesEn = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    const dayNamesFr = ["Dim", "Lun", "Mar", "Mer", "Jeu", "Ven", "Sam"];

    const monthNames = language === 'fr' ? monthNamesFr : monthNamesEn;
    const dayNames = language === 'fr' ? dayNamesFr : dayNamesEn;

    const handlePrevMonth = () => {
        if (currentMonth === 0) {
            setCurrentMonth(11);
            setCurrentYear(currentYear - 1);
        } else {
            setCurrentMonth(currentMonth - 1);
        }
    };

    const handleNextMonth = () => {
        if (currentMonth === 11) {
            setCurrentMonth(0);
            setCurrentYear(currentYear + 1);
        } else {
            setCurrentMonth(currentMonth + 1);
        }
    };

    // Helper to get mocked status for a specific day
    const getDayStatus = (day: number): DayStatus => {
        const dateObj = new Date(currentYear, currentMonth, day);
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        if (dateObj < today) return 'past';

        const dayOfWeek = dateObj.getDay();
        // Saturday (6) and Sunday (0) are weekends (branch closed)
        if (dayOfWeek === 0 || dayOfWeek === 6) return 'holiday';

        return 'available';
    };

    const handleDateClick = (day: number) => {
        const status = getDayStatus(day);
        if (status === 'past' || status === 'holiday') return;

        const dateString = `${currentYear}-${String(currentMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
        onSelectDate(dateString);
    };

    const renderDays = () => {
        const days = [];
        // Empty slots for previous month
        for (let i = 0; i < firstDayOfMonth; i++) {
            days.push(<div key={`empty-${i}`} className="h-14 sm:h-20" />);
        }

        for (let day = 1; day <= daysInMonth; day++) {
            const status = getDayStatus(day);
            const dateString = `${currentYear}-${String(currentMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
            const isSelected = selectedDate === dateString;

            let statusClasses = "";
            if (status === 'past') {
                statusClasses = "text-muted/30 cursor-not-allowed bg-background/50";
            } else if (status === 'holiday') {
                statusClasses = "text-[#EF4444] bg-[#EF4444]/10 border border-[#EF4444]/20 cursor-not-allowed";
            } else {
                // Available
                if (isSelected) {
                    statusClasses = "bg-white text-black font-bold shadow-[0_0_15px_rgba(255,255,255,0.3)] border border-white";
                } else {
                    statusClasses = "text-foreground bg-card border border-border-card hover:border-white transition-colors cursor-pointer"; // White
                }
            }

            days.push(
                <div
                    key={day}
                    onClick={() => handleDateClick(day)}
                    className={clsx(
                        "h-14 sm:h-20 rounded-xl flex flex-col items-center justify-center p-2 relative transition-all duration-200",
                        statusClasses
                    )}
                >
                    <span className="text-lg sm:text-xl">{day}</span>
                    {status === 'holiday' && <span className="text-[9px] sm:text-[10px] mt-1 uppercase font-medium tracking-tighter sm:tracking-normal">Off</span>}
                    {status === 'available' && !isSelected && <span className="text-[9px] sm:text-[10px] mt-1 text-muted uppercase font-medium tracking-tighter sm:tracking-normal">Avail.</span>}
                    {isSelected && <span className="text-[9px] sm:text-[10px] mt-1 uppercase font-bold tracking-tighter sm:tracking-normal">Sel.</span>}
                </div>
            );
        }

        return days;
    };

    return (
        <div className="w-full bg-background p-4 sm:p-6 rounded-2xl border border-border-card">
            {/* Header */}
            <div className="flex items-center justify-between mb-6">
                <button
                    type="button"
                    onClick={handlePrevMonth}
                    className="p-2 bg-card border border-border-card rounded-xl hover:bg-[#212128] transition-colors"
                >
                    <ChevronLeft className="w-5 h-5 text-foreground" />
                </button>
                <h3 className="text-xl sm:text-2xl font-medium text-foreground">
                    {monthNames[currentMonth]} {currentYear}
                </h3>
                <button
                    type="button"
                    onClick={handleNextMonth}
                    className="p-2 bg-card border border-border-card rounded-xl hover:bg-[#212128] transition-colors"
                >
                    <ChevronRight className="w-5 h-5 text-foreground" />
                </button>
            </div>

            {/* Legend */}
            <div className="flex justify-center gap-4 sm:gap-8 mb-6 text-xs sm:text-sm font-medium">
                <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full bg-white border border-white"></div>
                    <span className="text-foreground">Available</span>
                </div>
                <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full bg-[#EF4444]/20 border border-[#EF4444]"></div>
                    <span className="text-[#EF4444]">Weekend</span>
                </div>
            </div>

            {/* Days of Week */}
            <div className="grid grid-cols-7 gap-2 sm:gap-3 mb-2">
                {dayNames.map(day => (
                    <div key={day} className="text-center text-xs sm:text-sm font-medium text-muted py-2 uppercase tracking-wider">
                        {day}
                    </div>
                ))}
            </div>

            {/* Calendar Grid */}
            <div className="grid grid-cols-7 gap-2 sm:gap-3">
                {renderDays()}
            </div>
        </div>
    );
}
