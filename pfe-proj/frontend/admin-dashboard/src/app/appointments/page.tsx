"use client";

import React, { useState, useMemo, useEffect, useCallback } from "react";
import Table from "@/components/ui/Table";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import { TableSkeleton, Skeleton } from "@/components/ui/Skeleton";
import { useI18n } from "@/contexts/I18nContext";
import { useAuth } from "@/contexts/AuthContext";
import {
  fetchAppointments,
  updateAppointmentStatus,
  type ApiAppointment,
} from "@/lib/api";

const API_STATUS = ["awaiting", "upcoming", "completed", "cancelled"] as const;
type ApiAppointmentStatus = (typeof API_STATUS)[number];

function normalizeStatus(s: string): ApiAppointmentStatus {
  const lower = (s || "").toLowerCase();
  if (lower === "awaiting" || lower === "upcoming" || lower === "completed" || lower === "cancelled") return lower;
  return "awaiting";
}

export default function AppointmentsPage() {
  const { t } = useI18n();
  const { token } = useAuth();
  const [appointments, setAppointments] = useState<ApiAppointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [branchFilter, setBranchFilter] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<string>("all");

  const getStatusLabel = (status: string) => {
    switch (normalizeStatus(status)) {
      case "awaiting":
        return t("appointments.statusAwaiting");
      case "upcoming":
        return t("appointments.statusUpcoming");
      case "completed":
        return t("appointments.statusCompleted");
      case "cancelled":
        return t("appointments.statusCancelled");
      default:
        return status;
    }
  };

  const loadAppointments = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    setError(null);
    try {
      const data = await fetchAppointments(token);
      setAppointments(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load appointments");
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    loadAppointments();
  }, [loadAppointments]);

  const filtered = useMemo(() => {
    let list = [...appointments];
    if (branchFilter !== "all") {
      list = list.filter((a) =>
        a.branch.toLowerCase().includes(branchFilter.toLowerCase())
      );
    }
    if (statusFilter !== "all") {
      list = list.filter((a) => normalizeStatus(a.status) === statusFilter);
    }
    return list;
  }, [appointments, branchFilter, statusFilter]);

  const handleUpdateStatus = async (
    id: number,
    status: "awaiting" | "upcoming" | "completed" | "cancelled"
  ) => {
    if (!token) return;
    try {
      await updateAppointmentStatus(token, id, status);
      await loadAppointments();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to update appointment");
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col gap-6 w-full">
        <Skeleton className="h-7 w-40 mb-2" />
        <div className="flex gap-4 flex-wrap">
          <Skeleton className="h-10 w-[220px]" />
          <Skeleton className="h-10 w-[180px]" />
        </div>
        <TableSkeleton rows={5} columns={7} showAddButton={false} compact />
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col gap-6 w-full">
        <h2 className="text-xl font-semibold text-foreground">{t("appointments.title")}</h2>
        <p className="text-destructive">{error}</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6 w-full">
      <h2 className="text-xl font-semibold text-foreground">{t("appointments.title")}</h2>
      <div className="flex flex-col sm:flex-row gap-4 flex-wrap">
        <select
          value={branchFilter}
          onChange={(e) => setBranchFilter(e.target.value)}
          className="bg-background border border-border-card rounded-xl px-4 py-2.5 text-foreground text-sm outline-none focus:border-accent-blue max-w-[220px]"
        >
          <option value="all">{t("appointments.allBranches")}</option>
          <option value="tunis">Tunis - Siège Central</option>
          <option value="lac">Les Berges du Lac</option>
          <option value="sousse">Sousse - Khezama</option>
          <option value="sfax">Sfax - Centre</option>
        </select>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="bg-background border border-border-card rounded-xl px-4 py-2.5 text-foreground text-sm outline-none focus:border-accent-blue max-w-[180px]"
        >
          <option value="all">{t("appointments.allStatuses")}</option>
          <option value="awaiting">{t("appointments.statusAwaiting")}</option>
          <option value="upcoming">{t("appointments.statusUpcoming")}</option>
          <option value="completed">{t("appointments.statusCompleted")}</option>
          <option value="cancelled">{t("appointments.statusCancelled")}</option>
        </select>
      </div>
      <Table<ApiAppointment>
        keyExtractor={(row) => String(row.id)}
        columns={[
          {
            key: "userName",
            label: t("appointments.user"),
            render: (row) => row.userName,
          },
          { key: "service", label: t("appointments.service") },
          { key: "branch", label: t("appointments.branch") },
          { key: "date", label: t("appointments.date") },
          { key: "time", label: t("appointments.time") },
          {
            key: "status",
            label: t("appointments.status"),
            render: (row) => {
              const status = normalizeStatus(row.status);
              return (
                <Badge
                  variant={
                    status === "awaiting"
                      ? "warning"
                      : status === "upcoming"
                        ? "default"
                        : status === "completed"
                          ? "success"
                          : "danger"
                  }
                >
                  {getStatusLabel(row.status)}
                </Badge>
              );
            },
          },
          {
            key: "id",
            label: t("appointments.actions"),
            render: (row) => {
              const status = normalizeStatus(row.status);
              if (status === "awaiting") {
                return (
                  <div className="flex gap-2 flex-wrap">
                    <Button
                      size="sm"
                      variant="primary"
                      onClick={() => handleUpdateStatus(row.id, "upcoming")}
                    >
                      {t("appointments.confirmButton")}
                    </Button>
                    <Button
                      size="sm"
                      variant="danger"
                      onClick={() => handleUpdateStatus(row.id, "cancelled")}
                    >
                      {t("appointments.cancelButton")}
                    </Button>
                  </div>
                );
              }
              if (status === "upcoming") {
                return (
                  <div className="flex gap-2 flex-wrap">
                    <Button
                      size="sm"
                      variant="primary"
                      onClick={() => handleUpdateStatus(row.id, "completed")}
                    >
                      {t("appointments.markCompletedButton")}
                    </Button>
                    <Button
                      size="sm"
                      variant="danger"
                      onClick={() => handleUpdateStatus(row.id, "cancelled")}
                    >
                      {t("appointments.cancelButton")}
                    </Button>
                  </div>
                );
              }
              return <span className="text-muted text-sm">—</span>;
            },
          },
        ]}
        data={filtered}
      />
    </div>
  );
}
