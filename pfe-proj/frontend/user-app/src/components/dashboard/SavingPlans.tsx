"use client";

import React, { useState, useEffect, useCallback } from 'react';
import { MoreHorizontal, Apple, Monitor, Umbrella, Pencil, Check, X, Trash2, PlusCircle, Wallet, Pause, Play } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import {
  fetchMySavingPlans,
  createSavingPlan,
  updateSavingPlan,
  deleteSavingPlan,
  depositToSavingPlan,
  withdrawFromSavingPlan,
  type ApiSavingPlan,
} from '@/lib/api';

const ICONS: LucideIcon[] = [Apple, Monitor, Umbrella];
const COLORS = ['#8BA1FF', '#A2B2FF', '#6076FF'];
const PERIOD_TYPES = [{ value: 'DAY', label: 'day(s)' }, { value: 'WEEK', label: 'week(s)' }, { value: 'MONTH', label: 'month(s)' }] as const;
const DAYS_OF_WEEK = [
  { value: 1, label: 'Monday' }, { value: 2, label: 'Tuesday' }, { value: 3, label: 'Wednesday' },
  { value: 4, label: 'Thursday' }, { value: 5, label: 'Friday' }, { value: 6, label: 'Saturday' }, { value: 7, label: 'Sunday' },
];

function toDisplayPlan(api: ApiSavingPlan, index: number): DisplayPlan {
  return {
    id: String(api.id),
    name: api.name,
    monthlySaving: Number(api.monthlySaving),
    currentAmount: Number(api.currentAmount),
    targetAmount: Number(api.targetAmount),
    icon: ICONS[index % ICONS.length],
    color: COLORS[index % COLORS.length],
    apiId: api.id,
    periodType: api.periodType ?? null,
    periodInterval: api.periodInterval ?? null,
    amountPerPeriod: api.amountPerPeriod != null ? Number(api.amountPerPeriod) : null,
    currency: api.currency ?? 'TND',
    autoDebitEnabled: api.autoDebitEnabled ?? false,
    debitTime: api.debitTime ?? null,
    debitDayOfWeek: api.debitDayOfWeek ?? null,
    debitDayOfMonth: api.debitDayOfMonth ?? null,
    nextDebitAt: api.nextDebitAt ?? null,
  };
}

interface DisplayPlan {
  id: string;
  name: string;
  monthlySaving: number;
  currentAmount: number;
  targetAmount: number;
  icon: LucideIcon;
  color: string;
  apiId: number;
  periodType: string | null;
  periodInterval: number | null;
  amountPerPeriod: number | null;
  currency: string;
  autoDebitEnabled: boolean;
  debitTime: string | null;
  debitDayOfWeek: number | null;
  debitDayOfMonth: number | null;
  nextDebitAt: string | null;
}

interface SavingPlansProps {
  /** When provided, used as initial data and initial fetch is skipped (e.g. from parent page). */
  initialPlans?: ApiSavingPlan[] | null;
  /** Called after plans are loaded (e.g. after mount fetch or after mutation) so parent can sync metrics. */
  onPlansChange?: (plans: ApiSavingPlan[]) => void;
  /** Called after deposit/withdraw so parent can refresh account balance if needed. */
  onBalanceChange?: () => void;
}

export default function SavingPlans({ initialPlans, onPlansChange, onBalanceChange }: SavingPlansProps = {}) {
  const { token } = useAuth();
  const [plans, setPlans] = useState<DisplayPlan[]>(() =>
    (initialPlans ?? []).map((p, i) => toDisplayPlan(p, i))
  );
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<{
    name: string; currentAmount: number; targetAmount: number; monthlySaving: number;
    periodType: string; periodInterval: number; amountPerPeriod: number; currency: string;
    autoDebitEnabled: boolean; debitTime: string; debitDayOfWeek: number; debitDayOfMonth: number;
  }>({
    name: '',
    currentAmount: 0,
    targetAmount: 0,
    monthlySaving: 0,
    periodType: 'MONTH',
    periodInterval: 1,
    amountPerPeriod: 0,
    currency: 'TND',
    autoDebitEnabled: false,
    debitTime: '09:00',
    debitDayOfWeek: 1,
    debitDayOfMonth: 1,
  });
  const [depositModal, setDepositModal] = useState<{ planId: string; apiId: number; amount: string; error: string | null } | null>(null);
  const [withdrawModal, setWithdrawModal] = useState<{ planId: string; apiId: number; currentAmount: number; amount: string; error: string | null } | null>(null);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isDeleteMode, setIsDeleteMode] = useState(false);
  const [loading, setLoading] = useState(!initialPlans);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const loadPlans = useCallback(async () => {
    if (!token) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const list = await fetchMySavingPlans(token);
      setPlans(list.map((p, i) => toDisplayPlan(p, i)));
      onPlansChange?.(list);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load saving plans');
    } finally {
      setLoading(false);
    }
  }, [token, onPlansChange]);

  useEffect(() => {
    if (initialPlans === undefined || initialPlans === null) {
      loadPlans();
      return;
    }
    setPlans(initialPlans.map((p, i) => toDisplayPlan(p, i)));
    setLoading(false);
  }, [initialPlans, loadPlans]);

  const handleAddPlan = async () => {
    if (!token || saving) return;
    setSaving(true);
    setError(null);
    try {
      const created = await createSavingPlan(token, {
        name: 'New Plan',
        monthlySaving: 0,
        currentAmount: 0,
        targetAmount: 1000,
      });
      await loadPlans();
      setEditingId(String(created.id));
      setEditForm({
        name: created.name,
        currentAmount: Number(created.currentAmount),
        targetAmount: Number(created.targetAmount),
        monthlySaving: Number(created.monthlySaving),
        periodType: created.periodType ?? 'MONTH',
        periodInterval: created.periodInterval ?? 1,
        amountPerPeriod: created.amountPerPeriod != null ? Number(created.amountPerPeriod) : 0,
        currency: created.currency ?? 'TND',
        autoDebitEnabled: created.autoDebitEnabled ?? false,
        debitTime: created.debitTime ?? '09:00',
        debitDayOfWeek: created.debitDayOfWeek ?? 1,
        debitDayOfMonth: created.debitDayOfMonth ?? 1,
      });
      setIsMenuOpen(false);
      setIsDeleteMode(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create plan');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleDeleteMode = () => {
    setIsDeleteMode(!isDeleteMode);
    setIsMenuOpen(false);
    setEditingId(null);
  };

  const handleDeletePlan = async (id: string) => {
    const plan = plans.find((p) => p.id === id);
    if (!token || !plan || saving) return;
    if (plan.currentAmount > 0) {
      const ok = window.confirm(
        `This plan has ${plan.currentAmount.toFixed(2)} ${plan.currency}. That amount will be withdrawn to your account and the plan will be closed. Continue?`
      );
      if (!ok) return;
    }
    setSaving(true);
    setError(null);
    try {
      await deleteSavingPlan(token, plan.apiId);
      await loadPlans();
      onBalanceChange?.();
      if (plans.length <= 1) setIsDeleteMode(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete plan');
    } finally {
      setSaving(false);
    }
  };

  const handleEditClick = (plan: DisplayPlan) => {
    setEditingId(plan.id);
    setEditForm({
      name: plan.name,
      currentAmount: plan.currentAmount,
      targetAmount: plan.targetAmount,
      monthlySaving: plan.monthlySaving,
      periodType: plan.periodType ?? 'MONTH',
      periodInterval: plan.periodInterval ?? 1,
      amountPerPeriod: plan.amountPerPeriod ?? 0,
      currency: plan.currency ?? 'TND',
      autoDebitEnabled: plan.autoDebitEnabled,
      debitTime: plan.debitTime ?? '09:00',
      debitDayOfWeek: plan.debitDayOfWeek ?? 1,
      debitDayOfMonth: plan.debitDayOfMonth ?? 1,
    });
    setIsDeleteMode(false);
    setIsMenuOpen(false);
  };

  const handleSave = async (id: string) => {
    const plan = plans.find((p) => p.id === id);
    if (!token || !plan || saving) return;
    setSaving(true);
    setError(null);
    try {
      await updateSavingPlan(token, plan.apiId, {
        name: editForm.name,
        monthlySaving: editForm.monthlySaving,
        currentAmount: editForm.currentAmount,
        targetAmount: editForm.targetAmount,
        periodType: editForm.periodType || null,
        periodInterval: editForm.periodInterval || null,
        amountPerPeriod: editForm.amountPerPeriod > 0 ? editForm.amountPerPeriod : null,
        currency: editForm.currency || null,
        autoDebitEnabled: editForm.autoDebitEnabled,
        debitTime: editForm.debitTime || null,
        debitDayOfWeek: editForm.periodType === 'WEEK' ? editForm.debitDayOfWeek : null,
        debitDayOfMonth: editForm.periodType === 'MONTH' ? editForm.debitDayOfMonth : null,
      });
      await loadPlans();
      setEditingId(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update plan');
    } finally {
      setSaving(false);
    }
  };

  const handleDeposit = async () => {
    if (!token || !depositModal || saving) return;
    const amount = Number(depositModal.amount);
    if (!(amount > 0)) {
      setDepositModal((m) => m ? { ...m, error: 'Amount must be positive' } : null);
      return;
    }
    setSaving(true);
    setDepositModal((m) => m ? { ...m, error: null } : null);
    try {
      await depositToSavingPlan(token, depositModal.apiId, amount);
      await loadPlans();
      onBalanceChange?.();
      setDepositModal(null);
    } catch (err) {
      setDepositModal((m) => m ? { ...m, error: err instanceof Error ? err.message : 'Deposit failed' } : null);
    } finally {
      setSaving(false);
    }
  };

  const handleWithdraw = async () => {
    if (!token || !withdrawModal || saving) return;
    const amount = Number(withdrawModal.amount);
    if (!(amount > 0)) {
      setWithdrawModal((m) => m ? { ...m, error: 'Amount must be positive' } : null);
      return;
    }
    if (amount > withdrawModal.currentAmount) {
      setWithdrawModal((m) => m ? { ...m, error: 'Amount exceeds plan balance' } : null);
      return;
    }
    setSaving(true);
    setWithdrawModal((m) => m ? { ...m, error: null } : null);
    try {
      await withdrawFromSavingPlan(token, withdrawModal.apiId, amount);
      await loadPlans();
      onBalanceChange?.();
      setWithdrawModal(null);
    } catch (err) {
      setWithdrawModal((m) => m ? { ...m, error: err instanceof Error ? err.message : 'Withdraw failed' } : null);
    } finally {
      setSaving(false);
    }
  };

  const handlePauseResume = async (plan: DisplayPlan) => {
    if (!token || saving) return;
    setSaving(true);
    setError(null);
    try {
      await updateSavingPlan(token, plan.apiId, {
        name: plan.name,
        monthlySaving: plan.monthlySaving,
        currentAmount: plan.currentAmount,
        targetAmount: plan.targetAmount,
        periodType: plan.periodType ?? undefined,
        periodInterval: plan.periodInterval ?? undefined,
        amountPerPeriod: plan.amountPerPeriod ?? undefined,
        currency: plan.currency,
        autoDebitEnabled: !plan.autoDebitEnabled,
        debitTime: plan.debitTime ?? undefined,
        debitDayOfWeek: plan.debitDayOfWeek ?? undefined,
        debitDayOfMonth: plan.debitDayOfMonth ?? undefined,
      });
      await loadPlans();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update plan');
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    setEditingId(null);
  };

  const formatCurrency = (amount: number) => {
    return `TND ${amount.toLocaleString('en-US')}`;
  };

  if (loading) {
    return (
      <div className="bg-card border border-border-card rounded-2xl flex-1 p-6 flex flex-col min-w-[320px]">
        <div className="h-4 w-28 bg-muted/50 rounded animate-pulse mb-6" />
        <div className="space-y-6">
          {[1, 2, 3].map((i) => (
            <div key={i} className="flex gap-4">
              <div className="w-12 h-12 bg-muted/40 rounded-xl animate-pulse shrink-0" />
              <div className="flex-1 space-y-2">
                <div className="h-4 w-32 bg-muted/40 rounded animate-pulse" />
                <div className="h-3 w-full bg-muted/30 rounded animate-pulse" />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="bg-card border border-border-card rounded-2xl p-6 flex flex-col min-w-[320px]">
      <div className="flex justify-between items-center mb-6 relative">
        <h3 className="text-base font-medium">Saving Plans</h3>
        {error && <p className="text-xs text-[#EF4444] absolute left-0 top-8">{error}</p>}
        <button
          onClick={() => setIsMenuOpen(!isMenuOpen)}
          className="bg-transparent border-none p-0 flex items-center justify-center"
          disabled={saving}
        >
          <MoreHorizontal className="w-4 h-4 text-muted cursor-pointer hover:text-foreground" />
        </button>
        {isMenuOpen && (
          <div className="absolute top-6 right-0 w-32 bg-background border border-border-card rounded-lg shadow-lg z-10 py-1 overflow-hidden">
            <button
              onClick={handleAddPlan}
              disabled={saving}
              className="w-full text-left px-4 py-2 text-xs text-muted hover:text-foreground hover:bg-card cursor-pointer bg-transparent border-none transition-colors disabled:opacity-50"
            >
              Add Plan
            </button>
            <button
              onClick={handleToggleDeleteMode}
              className="w-full text-left px-4 py-2 text-xs text-[#EF4444] hover:text-foreground hover:bg-[rgba(239,68,68,0.2)] cursor-pointer bg-transparent border-none transition-colors"
            >
              {isDeleteMode ? 'Cancel Delete' : 'Delete Plan'}
            </button>
          </div>
        )}
      </div>

      <div className="flex flex-col gap-6">
        {plans.length === 0 && !loading && (
          <p className="text-sm text-muted">No saving plans yet. Add a plan to get started.</p>
        )}
        {plans.map((plan) => {
          const Icon = plan.icon;
          const isEditing = editingId === plan.id;
          const progressPercentage = plan.targetAmount > 0
            ? Math.min((plan.currentAmount / plan.targetAmount) * 100, 100)
            : 0;

          return (
            <div key={plan.id} className="flex gap-4">
              <div className="w-12 h-12 bg-background border border-border-card rounded-xl flex items-center justify-center shrink-0">
                <Icon className="w-6 h-6 text-foreground" />
              </div>

              <div className="flex-1 flex flex-col justify-center">
                <div className="flex justify-between items-center">
                  <span className="font-medium text-[15px]">{plan.name}</span>
                  {!isEditing && !isDeleteMode && (
                    <button
                      onClick={() => handleEditClick(plan)}
                      disabled={saving}
                      className="text-muted hover:text-[#F09831] transition-colors p-1 bg-transparent border-none cursor-pointer disabled:opacity-50"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                  )}
                  {isDeleteMode && (
                    <button
                      onClick={() => handleDeletePlan(plan.id)}
                      disabled={saving}
                      className="text-[#EF4444] hover:text-foreground hover:bg-[#EF4444] rounded transition-colors p-1 bg-[rgba(239,68,68,0.1)] border-none cursor-pointer disabled:opacity-50"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                {isEditing ? (
                  <div className="mt-2 flex flex-col gap-2 bg-background p-3 rounded-lg border border-border-card">
                    <div className="flex flex-col gap-1">
                      <label className="text-[10px] text-muted uppercase tracking-wider">Plan Name</label>
                      <input
                        type="text"
                        value={editForm.name}
                        onChange={(e) => setEditForm((prev) => ({ ...prev, name: e.target.value }))}
                        className="bg-card border border-border-card rounded text-foreground text-xs p-1.5 focus:border-[#F09831] outline-none"
                      />
                    </div>
                    <div className="flex flex-col gap-1">
                      <label className="text-[10px] text-muted uppercase tracking-wider">Current Amount (TND)</label>
                      <input
                        type="number"
                        value={editForm.currentAmount}
                        onChange={(e) => setEditForm((prev) => ({ ...prev, currentAmount: Number(e.target.value) }))}
                        className="bg-card border border-border-card rounded text-foreground text-xs p-1.5 focus:border-[#F09831] outline-none"
                      />
                    </div>
                    <div className="flex flex-col gap-1">
                      <label className="text-[10px] text-muted uppercase tracking-wider">Target Amount (TND)</label>
                      <input
                        type="number"
                        value={editForm.targetAmount}
                        onChange={(e) => setEditForm((prev) => ({ ...prev, targetAmount: Number(e.target.value) }))}
                        className="bg-card border border-border-card rounded text-foreground text-xs p-1.5 focus:border-[#F09831] outline-none"
                      />
                    </div>
                    <div className="flex flex-col gap-1">
                      <label className="text-[10px] text-muted uppercase tracking-wider">Monthly Saving (TND)</label>
                      <input
                        type="number"
                        value={editForm.monthlySaving}
                        onChange={(e) => setEditForm((prev) => ({ ...prev, monthlySaving: Number(e.target.value) }))}
                        className="bg-card border border-border-card rounded text-foreground text-xs p-1.5 focus:border-[#F09831] outline-none"
                      />
                    </div>
                    <div className="border-t border-border-card pt-2 mt-1">
                      <p className="text-[10px] text-muted uppercase tracking-wider mb-1">Auto-debit schedule</p>
                      <label className="flex items-center gap-2 text-xs cursor-pointer">
                        <input
                          type="checkbox"
                          checked={editForm.autoDebitEnabled}
                          onChange={(e) => setEditForm((prev) => ({ ...prev, autoDebitEnabled: e.target.checked }))}
                          className="rounded border-border-card"
                        />
                        Enable auto-debit from balance
                      </label>
                      {editForm.autoDebitEnabled && (
                        <>
                          <div className="flex gap-2 mt-2">
                            <div className="flex-1 flex flex-col gap-0.5">
                              <label className="text-[10px] text-muted">Every</label>
                              <input
                                type="number"
                                min={1}
                                value={editForm.periodInterval}
                                onChange={(e) => setEditForm((prev) => ({ ...prev, periodInterval: Number(e.target.value) || 1 }))}
                                className="bg-card border border-border-card rounded text-foreground text-xs p-1.5"
                              />
                            </div>
                            <div className="flex-1 flex flex-col gap-0.5">
                              <label className="text-[10px] text-muted">Period</label>
                              <select
                                value={editForm.periodType}
                                onChange={(e) => setEditForm((prev) => ({ ...prev, periodType: e.target.value }))}
                                className="bg-card border border-border-card rounded text-foreground text-xs p-1.5"
                              >
                                {PERIOD_TYPES.map(({ value, label }) => (
                                  <option key={value} value={value}>{label}</option>
                                ))}
                              </select>
                            </div>
                          </div>
                          <div className="flex gap-2 mt-1">
                            <div className="flex-1 flex flex-col gap-0.5">
                              <label className="text-[10px] text-muted">Amount per period</label>
                              <input
                                type="number"
                                min={0}
                                step={0.01}
                                value={editForm.amountPerPeriod}
                                onChange={(e) => setEditForm((prev) => ({ ...prev, amountPerPeriod: Number(e.target.value) || 0 }))}
                                className="bg-card border border-border-card rounded text-foreground text-xs p-1.5"
                              />
                            </div>
                            <div className="flex-1 flex flex-col gap-0.5">
                              <label className="text-[10px] text-muted">Debit at (time)</label>
                              <input
                                type="time"
                                value={editForm.debitTime}
                                onChange={(e) => setEditForm((prev) => ({ ...prev, debitTime: e.target.value }))}
                                className="bg-card border border-border-card rounded text-foreground text-xs p-1.5"
                              />
                            </div>
                          </div>
                          {editForm.periodType === 'WEEK' && (
                            <div className="mt-1 flex flex-col gap-0.5">
                              <label className="text-[10px] text-muted">Day of week</label>
                              <select
                                value={editForm.debitDayOfWeek}
                                onChange={(e) => setEditForm((prev) => ({ ...prev, debitDayOfWeek: Number(e.target.value) }))}
                                className="bg-card border border-border-card rounded text-foreground text-xs p-1.5"
                              >
                                {DAYS_OF_WEEK.map((d) => (
                                  <option key={d.value} value={d.value}>{d.label}</option>
                                ))}
                              </select>
                            </div>
                          )}
                          {editForm.periodType === 'MONTH' && (
                            <div className="mt-1 flex flex-col gap-0.5">
                              <label className="text-[10px] text-muted">Day of month (1–31)</label>
                              <input
                                type="number"
                                min={1}
                                max={31}
                                value={editForm.debitDayOfMonth}
                                onChange={(e) => setEditForm((prev) => ({ ...prev, debitDayOfMonth: Math.min(31, Math.max(1, Number(e.target.value) || 1)) }))}
                                className="bg-card border border-border-card rounded text-foreground text-xs p-1.5"
                              />
                            </div>
                          )}
                        </>
                      )}
                    </div>
                    <div className="flex gap-2 mt-1">
                      <button
                        onClick={() => handleSave(plan.id)}
                        disabled={saving}
                        className="flex-1 bg-[rgba(34,197,94,0.1)] text-[#22C55E] hover:bg-[#22C55E] hover:text-foreground transition-colors border-none p-1.5 rounded text-xs flex items-center justify-center gap-1 cursor-pointer disabled:opacity-50"
                      >
                        <Check className="w-3 h-3" /> Save
                      </button>
                      <button
                        onClick={handleCancel}
                        className="flex-1 bg-[rgba(239,68,68,0.1)] text-[#EF4444] hover:bg-[#EF4444] hover:text-foreground transition-colors border-none p-1.5 rounded text-xs flex items-center justify-center gap-1 cursor-pointer"
                      >
                        <X className="w-3 h-3" /> Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <>
                    {(plan.amountPerPeriod != null && plan.amountPerPeriod > 0) && (
                      <div className="text-xs text-muted mt-1">
                        {plan.periodInterval} {plan.periodType === 'DAY' ? 'day' : plan.periodType === 'WEEK' ? 'week' : 'month'}(s): {formatCurrency(plan.amountPerPeriod)}
                      </div>
                    )}
                    {plan.autoDebitEnabled && plan.nextDebitAt && (
                      <div className="text-xs text-muted mt-0.5">
                        Next debit: {new Date(plan.nextDebitAt).toLocaleString(undefined, { dateStyle: 'short', timeStyle: 'short' })}
                      </div>
                    )}
                    {plan.autoDebitEnabled && !plan.nextDebitAt && (
                      <div className="text-xs text-muted mt-0.5">Auto-debit on (set schedule in edit)</div>
                    )}
                    <div className="text-xs text-muted mt-1 mb-2">
                      Monthly Saving: {formatCurrency(plan.monthlySaving)}
                    </div>
                    <div className="flex justify-between text-xs text-muted mb-2">
                      <span>{formatCurrency(plan.currentAmount)}</span>
                      <span>Target: {formatCurrency(plan.targetAmount)}</span>
                    </div>
                    <div className="h-1.5 bg-[#212128] rounded-sm overflow-hidden">
                      <div
                        className="h-full rounded-sm transition-all duration-1000 ease-out"
                        style={{ width: `${progressPercentage}%`, backgroundColor: plan.color }}
                      />
                    </div>
                    <div className="flex flex-wrap gap-1.5 mt-2">
                      <button
                        type="button"
                        onClick={() => setDepositModal({ planId: plan.id, apiId: plan.apiId, amount: '', error: null })}
                        disabled={saving}
                        className="inline-flex items-center gap-1 bg-[rgba(34,197,94,0.15)] text-[#22C55E] hover:bg-[#22C55E] hover:text-foreground text-xs px-2 py-1 rounded border-none cursor-pointer disabled:opacity-50"
                      >
                        <PlusCircle className="w-3 h-3" /> Add money
                      </button>
                      {plan.currentAmount > 0 && (
                        <button
                          type="button"
                          onClick={() => setWithdrawModal({ planId: plan.id, apiId: plan.apiId, currentAmount: plan.currentAmount, amount: '', error: null })}
                          disabled={saving}
                          className="inline-flex items-center gap-1 bg-[rgba(245,158,11,0.15)] text-[#F59E0B] hover:bg-[#F59E0B] hover:text-foreground text-xs px-2 py-1 rounded border-none cursor-pointer disabled:opacity-50"
                        >
                          <Wallet className="w-3 h-3" /> Withdraw
                        </button>
                      )}
                      {(plan.periodType && plan.amountPerPeriod != null && plan.amountPerPeriod > 0) && (
                        <button
                          type="button"
                          onClick={() => handlePauseResume(plan)}
                          disabled={saving}
                          className="inline-flex items-center gap-1 bg-muted/50 text-muted hover:bg-muted text-xs px-2 py-1 rounded border-none cursor-pointer disabled:opacity-50"
                        >
                          {plan.autoDebitEnabled ? <><Pause className="w-3 h-3" /> Pause</> : <><Play className="w-3 h-3" /> Resume</>}
                        </button>
                      )}
                    </div>
                  </>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {depositModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50" onClick={() => setDepositModal(null)}>
          <div className="bg-card border border-border-card rounded-xl p-4 shadow-xl max-w-sm w-full mx-4" onClick={(e) => e.stopPropagation()}>
            <h4 className="text-sm font-medium mb-2">Add money to plan</h4>
            <input
              type="number"
              min={0.01}
              step={0.01}
              placeholder="Amount (TND)"
              value={depositModal.amount}
              onChange={(e) => setDepositModal((m) => m ? { ...m, amount: e.target.value } : null)}
              className="w-full bg-background border border-border-card rounded text-foreground text-sm p-2 mb-2"
            />
            {depositModal.error && <p className="text-xs text-[#EF4444] mb-2">{depositModal.error}</p>}
            <div className="flex gap-2">
              <button onClick={handleDeposit} disabled={saving} className="flex-1 bg-[#22C55E] text-white border-none py-2 rounded text-sm cursor-pointer disabled:opacity-50">Deposit</button>
              <button onClick={() => setDepositModal(null)} className="flex-1 bg-muted text-foreground border-none py-2 rounded text-sm cursor-pointer">Cancel</button>
            </div>
          </div>
        </div>
      )}

      {withdrawModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50" onClick={() => setWithdrawModal(null)}>
          <div className="bg-card border border-border-card rounded-xl p-4 shadow-xl max-w-sm w-full mx-4" onClick={(e) => e.stopPropagation()}>
            <h4 className="text-sm font-medium mb-2">Withdraw from plan</h4>
            <p className="text-xs text-muted mb-1">Max: {formatCurrency(withdrawModal.currentAmount)}</p>
            <input
              type="number"
              min={0.01}
              max={withdrawModal.currentAmount}
              step={0.01}
              placeholder="Amount (TND)"
              value={withdrawModal.amount}
              onChange={(e) => setWithdrawModal((m) => m ? { ...m, amount: e.target.value } : null)}
              className="w-full bg-background border border-border-card rounded text-foreground text-sm p-2 mb-2"
            />
            {withdrawModal.error && <p className="text-xs text-[#EF4444] mb-2">{withdrawModal.error}</p>}
            <div className="flex gap-2">
              <button onClick={handleWithdraw} disabled={saving} className="flex-1 bg-[#F59E0B] text-white border-none py-2 rounded text-sm cursor-pointer disabled:opacity-50">Withdraw</button>
              <button onClick={() => setWithdrawModal(null)} className="flex-1 bg-muted text-foreground border-none py-2 rounded text-sm cursor-pointer">Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
