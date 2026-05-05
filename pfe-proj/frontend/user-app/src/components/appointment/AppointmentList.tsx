"use client";

import React, { useState, useEffect, useCallback } from 'react';
import { Calendar, MapPin, Clock, XCircle } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';
import { useAuth } from '@/contexts/AuthContext';
import clsx from 'clsx';
import { fetchMyAppointments, cancelAppointment, type ApiAppointment } from '@/lib/api';

interface AppointmentListProps {
  refreshTrigger?: number;
}

type StatusKey = ApiAppointment['status'] | string;

export default function AppointmentList({ refreshTrigger = 0 }: AppointmentListProps) {
  const { t } = useLanguage();
  const { token } = useAuth();
  const [appointments, setAppointments] = useState<ApiAppointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [cancellingId, setCancellingId] = useState<number | null>(null);
  const [cancelTarget, setCancelTarget] = useState<ApiAppointment | null>(null);

  const loadAppointments = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    setError(null);
    try {
      const data = await fetchMyAppointments(token);
      setAppointments(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load appointments');
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    loadAppointments();
  }, [loadAppointments, refreshTrigger]);

  const getStatusText = (status: StatusKey) => {
    const s = (status || '').toLowerCase();
    switch (s) {
      case 'upcoming':
      case 'confirmed': return t('appointment.list.status.confirmed');
      case 'awaiting':
      case 'pending': return t('appointment.list.status.pending');
      case 'completed': return t('appointment.list.status.completed');
      case 'cancelled': return t('appointment.list.status.cancelled');
      default: return status ? String(status) : t('appointment.list.status.pending');
    }
  };

  const getStatusPillClass = (status: StatusKey) => {
    const s = (status || '').toLowerCase();
    switch (s) {
      case 'upcoming':
      case 'confirmed':
        return 'bg-[rgba(240,152,49,0.1)] text-[#F09831]';
      case 'awaiting':
      case 'pending':
        return 'bg-amber-500/10 text-amber-600';
      case 'completed':
        return 'bg-[rgba(34,197,94,0.1)] text-[#22C55E]';
      case 'cancelled':
        return 'bg-[rgba(239,68,68,0.1)] text-[#EF4444]';
      default:
        return 'bg-muted/30 text-muted-foreground';
    }
  };

  const canCancel = (status: StatusKey) => {
    const s = (status || '').toLowerCase();
    return s === 'awaiting';
  };

  const openCancelModal = useCallback((app: ApiAppointment) => {
    if (!canCancel(app.status)) return;
    setCancelTarget(app);
  }, []);

  const closeCancelModal = useCallback(() => {
    if (!cancellingId) setCancelTarget(null);
  }, [cancellingId]);

  const confirmCancel = useCallback(async () => {
    const app = cancelTarget;
    if (!token || !app || !canCancel(app.status)) return;
    setCancellingId(app.id);
    try {
      await cancelAppointment(token, app.id);
      setCancelTarget(null);
      await loadAppointments();
    } catch {
      setError('Failed to cancel appointment');
    } finally {
      setCancellingId(null);
    }
  }, [token, cancelTarget, loadAppointments]);

  const isUpcoming = (status: StatusKey) => {
    const s = (status || '').toLowerCase();
    if (s === 'awaiting') return true;
    return s === 'upcoming' || s === 'confirmed' || s === 'pending';
  };
  const upcomingAppointments = appointments.filter(app => isUpcoming(app.status));
  const pastAppointments = appointments.filter(app => !isUpcoming(app.status));

  if (loading) {
    return (
      <div className="flex flex-col gap-6">
        <div className="bg-card border border-border-card rounded-2xl p-6">
          <h3 className="text-base font-medium mb-4">{t('appointment.list.upcoming')}</h3>
          <div className="flex flex-col gap-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="bg-background border border-border-card rounded-xl p-4 flex flex-col gap-3 animate-pulse">
                <div className="h-4 w-1/3 bg-muted/50 rounded" />
                <div className="h-3 w-1/2 bg-muted/40 rounded" />
                <div className="h-3 w-2/3 bg-muted/40 rounded" />
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col gap-6">
        <div className="bg-card border border-border-card rounded-2xl p-6">
          <h3 className="text-base font-medium mb-4">{t('appointment.list.upcoming')}</h3>
          <p className="text-destructive text-sm">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">

      {/* Cancel confirmation modal */}
      {cancelTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/50" aria-hidden onClick={closeCancelModal} />
          <div className="relative bg-card border border-border-card rounded-2xl shadow-xl max-w-sm w-full p-6 flex flex-col gap-4">
            <h4 className="text-lg font-semibold">{t('appointment.list.cancel_modal_title')}</h4>
            <p className="text-sm text-muted">{t('appointment.list.cancel_modal_description')}</p>
            {cancelTarget.service && (
              <p className="text-sm font-medium">{cancelTarget.service} — {cancelTarget.date} {cancelTarget.time}</p>
            )}
            <div className="flex gap-3 justify-end mt-2">
              <button
                type="button"
                onClick={closeCancelModal}
                disabled={!!cancellingId}
                className="px-4 py-2 rounded-xl border border-border-card bg-background hover:bg-muted/50 transition-colors text-sm font-medium disabled:opacity-50"
              >
                {t('appointment.list.cancel_modal_keep')}
              </button>
              <button
                type="button"
                onClick={confirmCancel}
                disabled={!!cancellingId}
                className="px-4 py-2 rounded-xl bg-red-500 text-white hover:bg-red-600 transition-colors text-sm font-medium disabled:opacity-50"
              >
                {cancellingId === cancelTarget.id ? t('appointment.list.cancel_modal_confirming') : t('appointment.list.cancel_modal_confirm')}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Upcoming Appointments */}
      <div className="bg-card border border-border-card rounded-2xl p-6">
        <h3 className="text-base font-medium mb-4">{t('appointment.list.upcoming')}</h3>

        {upcomingAppointments.length > 0 ? (
          <div className="flex flex-col gap-4">
            {upcomingAppointments.map((app) => (
              <div key={app.id} className="bg-background border border-[#F09831]/30 rounded-xl p-4 flex flex-col gap-3 relative overflow-hidden group hover:border-[#F09831] transition-colors">
                <div className="absolute left-0 top-0 bottom-0 w-1 bg-[#F09831]"></div>

                <div className="flex justify-between items-start pl-2 gap-2">
                  <span className="font-semibold text-[15px]">{app.service}</span>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className={clsx('text-[10px] uppercase tracking-wider px-2 py-1 rounded-md font-medium', getStatusPillClass(app.status))}>
                      {getStatusText(app.status)}
                    </span>
                    {canCancel(app.status) && (
                      <button
                        type="button"
                        onClick={() => openCancelModal(app)}
                        disabled={cancellingId === app.id}
                        className="p-1.5 rounded-lg border border-red-500/30 text-red-500 hover:bg-red-500/10 transition-colors disabled:opacity-50"
                        title={t('appointment.list.cancel')}
                      >
                        <XCircle className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
                <div className="flex flex-col gap-1.5 pl-2 mt-1">
                  <div className="flex items-center gap-2 text-xs text-muted">
                    <Calendar className="w-3.5 h-3.5" />
                    <span>{app.date}</span>
                    <Clock className="w-3.5 h-3.5 ml-2" />
                    <span>{app.time}</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-muted">
                    <MapPin className="w-3.5 h-3.5" />
                    <span>{app.branch}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-6 text-sm text-muted">
            {t('appointment.list.no_upcoming')}
          </div>
        )}
      </div>

      {/* Past Appointments */}
      {pastAppointments.length > 0 && (
        <div className="bg-card border border-border-card rounded-2xl p-6">
          <h3 className="text-base font-medium mb-4">{t('appointment.list.past')}</h3>
          <div className="flex flex-col gap-4">
            {pastAppointments.map((app) => (
              <div key={app.id} className="bg-background border border-border-card rounded-xl p-4 flex flex-col gap-3">
                <div className="flex justify-between items-start">
                  <span className="font-medium text-[15px] text-muted">{app.service}</span>
                  <span className={clsx('text-[10px] uppercase tracking-wider px-2 py-1 rounded-md font-medium', getStatusPillClass(app.status))}>
                    {getStatusText(app.status)}
                  </span>
                </div>
                <div className="flex flex-col gap-1.5 mt-1">
                  <div className="flex items-center gap-2 text-xs text-muted/70">
                    <Calendar className="w-3.5 h-3.5" />
                    <span>{app.date}</span>
                    <Clock className="w-3.5 h-3.5 ml-2" />
                    <span>{app.time}</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-muted/70">
                    <MapPin className="w-3.5 h-3.5" />
                    <span>{app.branch}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
