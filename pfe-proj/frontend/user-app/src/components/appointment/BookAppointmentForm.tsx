"use client";

import React, { useState, useEffect, useCallback } from 'react';
import { Calendar, Clock, MapPin, Briefcase, ChevronDown } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';
import { useAuth } from '@/contexts/AuthContext';
import AppointmentCalendar from '@/components/appointment/AppointmentCalendar';
import { fetchServices, fetchBranches, bookAppointment, type ApiService, type ApiBranch } from '@/lib/api';

const TIME_OPTIONS = [
  { value: "09:00", label: "09:00 AM" },
  { value: "10:00", label: "10:00 AM" },
  { value: "11:30", label: "11:30 AM" },
  { value: "14:00", label: "02:00 PM" },
  { value: "15:30", label: "03:30 PM" },
];

interface BookAppointmentFormProps {
  onBooked?: () => void;
}

export default function BookAppointmentForm({ onBooked }: BookAppointmentFormProps) {
  const { t } = useLanguage();
  const { token } = useAuth();
  const [services, setServices] = useState<ApiService[]>([]);
  const [branches, setBranches] = useState<ApiBranch[]>([]);
  const [serviceId, setServiceId] = useState<number | ''>('');
  const [branchId, setBranchId] = useState<number | ''>('');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [loading, setLoading] = useState(false);
  const [loadingOptions, setLoadingOptions] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    if (!token) {
      setLoadingOptions(false);
      return;
    }
    setLoadingOptions(true);
    Promise.all([
      fetchServices(token),
      fetchBranches(token),
    ])
      .then(([s, b]) => {
        setServices(s);
        setBranches(b);
      })
      .catch((e) => setError(e instanceof Error ? e.message : 'Failed to load'))
      .finally(() => setLoadingOptions(false));
  }, [token]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token || serviceId === '' || branchId === '' || !date || !time) return;
    setLoading(true);
    setError(null);
    setSuccess(false);
    try {
      await bookAppointment(token, {
        serviceId: serviceId as number,
        branchId: branchId as number,
        date,
        time,
      });
      setSuccess(true);
      setServiceId('');
      setBranchId('');
      setDate('');
      setTime('');
      onBooked?.();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to book appointment');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-card border border-border-card rounded-2xl p-8 w-full">
      <div className="mb-8">
        <h3 className="text-xl font-medium mb-2">{t('appointment.title')}</h3>
        <p className="text-muted text-sm">{t('appointment.subtitle')}</p>
      </div>

      {error && (
        <div className="mb-4 p-3 rounded-xl bg-red-500/10 text-red-500 text-sm">
          {error}
        </div>
      )}
      {success && (
        <div className="mb-4 p-3 rounded-xl bg-green-500/10 text-green-500 text-sm">
          {t('appointment.booked_success')}
        </div>
      )}

      {loadingOptions && (
        <div className="mb-4 p-4 rounded-xl bg-muted/30 text-muted text-sm animate-pulse">
          {t('appointment.loading_services')}
        </div>
      )}

      <form onSubmit={handleSubmit} className="flex flex-col gap-6">

        {/* Service Type */}
        <div className="relative">
          <div className="absolute left-4 top-1/2 -translate-y-1/2">
            <Briefcase className="w-5 h-5 text-muted" />
          </div>
          <select
            value={serviceId === '' ? '' : String(serviceId)}
            onChange={(e) => setServiceId(e.target.value ? Number(e.target.value) : '')}
            required
            disabled={loadingOptions}
            className="w-full bg-background border border-border-card rounded-xl py-3.5 pl-12 pr-10 text-foreground text-sm outline-none focus:border-[#F09831] transition-colors appearance-none cursor-pointer disabled:opacity-60"
          >
            <option value="" disabled className="text-muted">{t('appointment.form.service')}</option>
            {services.map((s) => (
              <option key={s.id} value={s.id}>{s.name}</option>
            ))}
          </select>
          <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none">
            <ChevronDown className="w-5 h-5 text-muted" />
          </div>
        </div>

        {/* Branch Location */}
        <div className="relative">
          <div className="absolute left-4 top-1/2 -translate-y-1/2">
            <MapPin className="w-5 h-5 text-muted" />
          </div>
          <select
            value={branchId === '' ? '' : String(branchId)}
            onChange={(e) => setBranchId(e.target.value ? Number(e.target.value) : '')}
            required
            disabled={loadingOptions}
            className="w-full bg-background border border-border-card rounded-xl py-3.5 pl-12 pr-10 text-foreground text-sm outline-none focus:border-[#F09831] transition-colors appearance-none cursor-pointer disabled:opacity-60"
          >
            <option value="" disabled className="text-muted">{t('appointment.form.branch')}</option>
            {branches.map((b) => (
              <option key={b.id} value={b.id}>{b.name}</option>
            ))}
          </select>
          <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none">
            <ChevronDown className="w-5 h-5 text-muted" />
          </div>
        </div>

        {/* Date & Time Selection */}
        <div className="flex flex-col gap-6">
          <div className="w-full">
            <AppointmentCalendar selectedDate={date} onSelectDate={setDate} />
          </div>

          <div className="relative w-full md:w-1/2">
            <div className="absolute left-4 top-1/2 -translate-y-1/2">
              <Clock className="w-5 h-5 text-muted" />
            </div>
            <select
              value={time}
              onChange={(e) => setTime(e.target.value)}
              required
              className="w-full bg-background border border-border-card rounded-xl py-3.5 pl-12 pr-10 text-foreground text-sm outline-none focus:border-[#F09831] transition-colors appearance-none cursor-pointer"
            >
              <option value="" disabled className="text-muted">{t('appointment.form.time')}</option>
              {TIME_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>{opt.label}</option>
              ))}
            </select>
            <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none">
              <ChevronDown className="w-5 h-5 text-muted" />
            </div>
          </div>
        </div>

        <div className="mt-4">
          <button
            type="submit"
            disabled={loading || loadingOptions}
            className="w-full bg-gradient-to-r from-[#F09831] to-[#F3B05F] text-black font-semibold py-4 rounded-xl shadow-lg hover:shadow-orange-500/20 transition-all duration-300 transform hover:-translate-y-0.5 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
          >
            {loading ? 'Booking...' : t('appointment.form.submit')}
          </button>
        </div>
      </form>
    </div>
  );
}
