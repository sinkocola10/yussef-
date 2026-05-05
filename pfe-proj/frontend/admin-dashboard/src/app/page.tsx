"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { Card, MetricCard } from "@/components/ui/Card";
import Table from "@/components/ui/Table";
import Badge from "@/components/ui/Badge";
import { DashboardSkeleton } from "@/components/ui/Skeleton";
import { BarChartCard } from "@/components/dashboard/BarChartCard";
import {
  Users,
  Building2,
  Briefcase,
  Calendar,
  CalendarCheck,
  CalendarX,
  ScrollText,
  FileText,
  CreditCard,
  PiggyBank,
  Wallet,
  ArrowLeftRight,
} from "lucide-react";
import { useI18n } from "@/contexts/I18nContext";
import { useAuth } from "@/contexts/AuthContext";
import { canAccess } from "@/lib/rbac";
import {
  fetchAdminUsers,
  fetchBranches,
  fetchServices,
  fetchAppointments,
  fetchAuditLogs,
  fetchCards,
  fetchSavingPlans,
  fetchAdminLoanApplications,
  fetchAccounts,
  fetchTransactions,
  type ApiUser,
  type ApiBranch,
  type ApiService,
  type ApiAppointment,
  type ApiAuditLog,
  type ApiCard,
  type ApiSavingPlan,
  type ApiAdminLoanApplication,
  type ApiUserAccount,
  type ApiAccountTransaction,
} from "@/lib/api";

const ACTION_LABELS: Record<string, string> = {
  ADMIN_LOGIN: "Logged in",
  USER_LIST_VIEWED: "Viewed users list",
  USER_VIEWED: "Viewed user",
  USER_CREATED: "Created user",
  USER_UPDATED: "Updated user",
  USER_DELETED: "Deleted user",
  BRANCH_LIST_VIEWED: "Viewed branches",
  BRANCH_CREATED: "Created branch",
  BRANCH_UPDATED: "Updated branch",
  BRANCH_DELETED: "Deleted branch",
  SERVICE_LIST_VIEWED: "Viewed services",
  SERVICE_CREATED: "Created service",
  SERVICE_UPDATED: "Updated service",
  SERVICE_DELETED: "Deleted service",
  APPOINTMENT_LIST_VIEWED: "Viewed appointments",
  APPOINTMENT_STATUS_UPDATED: "Updated appointment status",
};

function formatDate(iso: string): string {
  if (!iso) return "";
  try {
    const d = new Date(iso);
    return d.toLocaleString(undefined, {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return iso;
  }
}

function actionLabel(action: string): string {
  return ACTION_LABELS[action] ?? action;
}

interface DashboardData {
  users: ApiUser[];
  branches: ApiBranch[];
  services: ApiService[];
  appointments: ApiAppointment[];
  auditLogs: ApiAuditLog[];
  cards: ApiCard[];
  savingPlans: ApiSavingPlan[];
  loans: ApiAdminLoanApplication[];
  accounts: ApiUserAccount[];
  transactions: ApiAccountTransaction[];
}

export default function DashboardPage() {
  const { t } = useI18n();
  const { token, user } = useAuth();
  const role = user?.role;

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<DashboardData>({
    users: [],
    branches: [],
    services: [],
    appointments: [],
    auditLogs: [],
    cards: [],
    savingPlans: [],
    loans: [],
    accounts: [],
    transactions: [],
  });

  // Helper: only fetch if role has access to a route
  const can = useCallback((path: string) => canAccess(role, path), [role]);

  const load = useCallback(async () => {
    if (!token) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const fetches: Promise<unknown>[] = [
        can("/users")         ? fetchAdminUsers(token)              : Promise.resolve([]),
        can("/branches")      ? fetchBranches(token)                : Promise.resolve([]),
        can("/services")      ? fetchServices(token)                : Promise.resolve([]),
        can("/appointments")  ? fetchAppointments(token)            : Promise.resolve([]),
        can("/logs")          ? fetchAuditLogs(token, 0, 20)        : Promise.resolve({ content: [] }),
        can("/cards")         ? fetchCards(token)                   : Promise.resolve([]),
        can("/saving-plans")  ? fetchSavingPlans(token)             : Promise.resolve([]),
        can("/loans")         ? fetchAdminLoanApplications(token)   : Promise.resolve([]),
        can("/deposit")       ? fetchAccounts(token)                : Promise.resolve([]),
        can("/transactions")  ? fetchTransactions(token)            : Promise.resolve([]),
      ];

      const [
        usersRes, branchesRes, servicesRes, appointmentsRes, auditRes,
        cardsRes, savingPlansRes, loansRes, accountsRes, transactionsRes,
      ] = await Promise.allSettled(fetches);

      const val = <T,>(r: PromiseSettledResult<unknown>, fallback: T): T =>
        r.status === "fulfilled" ? (r.value as T) : fallback;

      setData({
        users:        val(usersRes, []) as ApiUser[],
        branches:     val(branchesRes, []) as ApiBranch[],
        services:     val(servicesRes, []) as ApiService[],
        appointments: val(appointmentsRes, []) as ApiAppointment[],
        auditLogs:    (val(auditRes, { content: [] }) as { content: ApiAuditLog[] }).content,
        cards:        val(cardsRes, []) as ApiCard[],
        savingPlans:  val(savingPlansRes, []) as ApiSavingPlan[],
        loans:        val(loansRes, []) as ApiAdminLoanApplication[],
        accounts:     val(accountsRes, []) as ApiUserAccount[],
        transactions: val(transactionsRes, []) as ApiAccountTransaction[],
      });
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load dashboard");
    } finally {
      setLoading(false);
    }
  }, [token, can]);

  useEffect(() => {
    load();
  }, [load]);

  if (loading) return <DashboardSkeleton />;

  if (error) {
    return (
      <div className="flex flex-col gap-6 w-full">
        <p className="text-danger text-sm">{error}</p>
        <button type="button" onClick={load} className="text-accent-blue hover:underline text-sm">
          Retry
        </button>
      </div>
    );
  }

  const { users, branches, services, appointments, auditLogs, cards, savingPlans, loans, accounts } = data;
  const pendingAppointments   = appointments.filter((a) => a.status === "upcoming").length;
  const completedAppointments = appointments.filter((a) => a.status === "completed").length;
  const pendingLoans          = loans.filter((l) => l.status === "PENDING").length;
  const underReviewLoans      = loans.filter((l) => l.status === "UNDER_REVIEW").length;

  const appointmentsByStatus = [
    { label: t("dashboard.appointmentsUpcoming"),  value: pendingAppointments },
    { label: t("dashboard.appointmentsCompleted"), value: completedAppointments },
    { label: t("dashboard.appointmentsCancelled"), value: appointments.filter((a) => a.status === "cancelled").length },
  ].filter((d) => d.value > 0);

  // Audit chart (SUPER_ADMIN only)
  const entityCounts: Record<string, number> = {};
  auditLogs.forEach((log) => {
    const key = log.entityType || "other";
    entityCounts[key] = (entityCounts[key] || 0) + 1;
  });
  const auditByEntity = Object.entries(entityCounts).map(([label, value]) => ({
    label: label.charAt(0).toUpperCase() + label.slice(1),
    value,
  }));

  const recentActivity = auditLogs.slice(0, 10);

  return (
    <div className="flex flex-col gap-6 w-full">
      {/* ── Metric Cards (role-gated) ── */}
      <section className="flex flex-col md:flex-row gap-6 flex-wrap">
        {can("/users") && (
          <Link href="/users" className="flex-1 min-w-[160px] max-w-[240px]">
            <MetricCard label={t("dashboard.totalUsers")} value={String(users.length)} icon={Users} />
          </Link>
        )}
        {can("/branches") && (
          <Link href="/branches" className="flex-1 min-w-[160px] max-w-[240px]">
            <MetricCard label={t("dashboard.totalBranches")} value={String(branches.length)} icon={Building2} />
          </Link>
        )}
        {can("/services") && (
          <Link href="/services" className="flex-1 min-w-[160px] max-w-[240px]">
            <MetricCard label={t("dashboard.totalServices")} value={String(services.length)} icon={Briefcase} />
          </Link>
        )}
        {can("/cards") && (
          <Link href="/cards" className="flex-1 min-w-[160px] max-w-[240px]">
            <MetricCard label="Total Cards" value={String(cards.length)} icon={CreditCard} />
          </Link>
        )}
        {can("/saving-plans") && (
          <Link href="/saving-plans" className="flex-1 min-w-[160px] max-w-[240px]">
            <MetricCard label="Saving Plans" value={String(savingPlans.length)} icon={PiggyBank} />
          </Link>
        )}
        {can("/loans") && (
          <Link href="/loans" className="flex-1 min-w-[160px] max-w-[240px]">
            <MetricCard label="Pending Loans" value={String(pendingLoans)} icon={FileText} />
          </Link>
        )}
        {can("/loans") && (
          <Link href="/loans" className="flex-1 min-w-[160px] max-w-[240px]">
            <MetricCard label="Under Review" value={String(underReviewLoans)} icon={FileText} />
          </Link>
        )}
        {can("/deposit") && (
          <Link href="/deposit" className="flex-1 min-w-[160px] max-w-[240px]">
            <MetricCard label="Client Accounts" value={String(accounts.length)} icon={Wallet} />
          </Link>
        )}
        {can("/appointments") && (
          <Link href="/appointments" className="flex-1 min-w-[160px] max-w-[240px]">
            <MetricCard label={t("dashboard.pendingAppointments")} value={String(pendingAppointments)} icon={Calendar} />
          </Link>
        )}
        {can("/appointments") && (
          <Link href="/appointments" className="flex-1 min-w-[160px] max-w-[240px]">
            <MetricCard label={t("dashboard.completedAppointments")} value={String(completedAppointments)} icon={CalendarCheck} />
          </Link>
        )}
        {can("/appointments") && (
          <div className="flex-1 min-w-[160px] max-w-[240px]">
            <MetricCard label={t("dashboard.totalAppointments")} value={String(appointments.length)} icon={CalendarX} />
          </div>
        )}
      </section>

      {/* ── Charts ── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {can("/appointments") && appointmentsByStatus.length > 0 && (
          <BarChartCard title={t("dashboard.appointmentsByStatus")} data={appointmentsByStatus} />
        )}
        {can("/logs") && auditByEntity.length > 0 && (
          <BarChartCard title={t("dashboard.auditByEntity")} data={auditByEntity} />
        )}
      </div>

      {/* ── Recent Activity (SUPER_ADMIN only) ── */}
      {can("/logs") && (
        <section>
          <Card>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-medium text-foreground">
                {t("dashboard.recentActivity")}
              </h3>
              <Link href="/logs" className="text-sm text-accent-blue hover:underline flex items-center gap-1">
                <ScrollText className="w-4 h-4" />
                {t("sidebar.logs")}
              </Link>
            </div>
            <Table
              keyExtractor={(row) => String(row.id)}
              columns={[
                { key: "id",                 label: t("logs.id"),     render: (row) => row.id },
                { key: "entityId",           label: t("logs.entityId"), render: (row) => (row.entityId != null ? String(row.entityId) : "—") },
                { key: "adminAuthenticator", label: t("logs.admin"),  render: (row) => <span className="font-medium">{row.adminAuthenticator}</span> },
                { key: "action",             label: t("logs.action"), render: (row) => actionLabel(row.action) },
                { key: "entityType",         label: t("logs.entity"), render: (row) => row.entityType ?? "—" },
                { key: "details",            label: t("logs.details"), render: (row) => (row.details ? String(row.details).slice(0, 40) : "—") },
                { key: "createdAt",          label: t("logs.date"),   render: (row) => formatDate(row.createdAt) },
              ]}
              data={recentActivity}
              emptyMessage={t("logs.noData")}
            />
          </Card>
        </section>
      )}

      {/* ── Appointments table for roles that CAN'T see audit logs ── */}
      {can("/appointments") && !can("/logs") && (
        <section>
          <Card>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-medium text-foreground">Recent Appointments</h3>
              <Link href="/appointments" className="text-sm text-accent-blue hover:underline flex items-center gap-1">
                <Calendar className="w-4 h-4" />
                View All
              </Link>
            </div>
            <Table
              keyExtractor={(row) => String(row.id)}
              columns={[
                { key: "id",       label: "ID",      render: (row) => row.id },
                { key: "userName", label: "Client",  render: (row) => <span className="font-medium">{row.userName}</span> },
                { key: "service",  label: "Service", render: (row) => row.service },
                { key: "branch",   label: "Branch",  render: (row) => row.branch },
                { key: "date",     label: "Date",    render: (row) => row.date },
                {
                  key: "status", label: "Status",
                  render: (row) => (
                    <Badge
                      variant={
                        row.status === "completed" ? "success"
                        : row.status === "upcoming"  ? "warning"
                        : row.status === "cancelled" ? "danger"
                        : "default"
                      }
                    >{row.status}</Badge>
                  ),
                },
              ]}
              data={appointments.slice(0, 10)}
              emptyMessage="No appointments found."
            />
          </Card>
        </section>
      )}
    </div>
  );
}
