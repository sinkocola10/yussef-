"use client";

import React, { useState, useEffect, useCallback } from "react";
import Table from "@/components/ui/Table";
import Button from "@/components/ui/Button";
import { TableSkeleton } from "@/components/ui/Skeleton";
import { useAuth } from "@/contexts/AuthContext";
import { useI18n } from "@/contexts/I18nContext";
import { fetchAuditLogs, type ApiAuditLog } from "@/lib/api";

const ACTION_LABELS: Record<string, string> = {
  ADMIN_LOGIN: "Logged in",
  USER_LIST_VIEWED: "Viewed users list",
  USER_VIEWED: "Viewed user details",
  USER_CREATED: "Created user",
  USER_UPDATED: "Updated user",
  USER_DELETED: "Deleted user",
  BRANCH_LIST_VIEWED: "Viewed branches list",
  BRANCH_CREATED: "Created branch",
  BRANCH_UPDATED: "Updated branch",
  BRANCH_DELETED: "Deleted branch",
  SERVICE_LIST_VIEWED: "Viewed services list",
  SERVICE_CREATED: "Created service",
  SERVICE_UPDATED: "Updated service",
  SERVICE_DELETED: "Deleted service",
  APPOINTMENT_LIST_VIEWED: "Viewed appointments list",
  APPOINTMENT_STATUS_UPDATED: "Updated appointment status",
};

function formatDate(iso: string): string {
  if (!iso) return "";
  try {
    const d = new Date(iso);
    return d.toLocaleString(undefined, {
      year: "numeric",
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

export default function LogsPage() {
  const { token } = useAuth();
  const { t } = useI18n();
  const [logs, setLogs] = useState<ApiAuditLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);
  const [size] = useState(20);

  const loadLogs = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    setError(null);
    try {
      const data = await fetchAuditLogs(token, page, size);
      setLogs(data.content);
      setTotalPages(data.totalPages);
      setTotalElements(data.totalElements);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load audit logs");
    } finally {
      setLoading(false);
    }
  }, [token, page, size]);

  useEffect(() => {
    loadLogs();
  }, [loadLogs]);

  if (loading && logs.length === 0) {
    return (
      <div className="flex flex-col gap-6 w-full">
        <TableSkeleton rows={8} columns={5} showAddButton={false} />
      </div>
    );
  }

  if (error && logs.length === 0) {
    return (
      <div className="flex flex-col gap-6 w-full">
        <h2 className="text-xl font-semibold text-foreground">{t("logs.title")}</h2>
        <p className="text-danger text-sm">{error}</p>
        <Button variant="secondary" onClick={loadLogs}>
          Retry
        </Button>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6 w-full">
      <div className="flex flex-col sm:flex-row justify-between gap-4">
        <h2 className="text-xl font-semibold text-foreground">{t("logs.title")}</h2>
      </div>

      <Table<ApiAuditLog>
        keyExtractor={(row) => String(row.id)}
        columns={[
          {
            key: "id",
            label: t("logs.id"),
            render: (row) => row.id,
          },
          {
            key: "entityId",
            label: t("logs.entityId"),
            render: (row) => (row.entityId != null ? String(row.entityId) : "—"),
          },
          {
            key: "adminAuthenticator",
            label: t("logs.admin"),
            render: (row) => (
              <span className="font-medium">{row.adminAuthenticator}</span>
            ),
          },
          {
            key: "action",
            label: t("logs.action"),
            render: (row) => actionLabel(row.action),
          },
          {
            key: "entityType",
            label: t("logs.entity"),
            render: (row) => row.entityType ?? "—",
          },
          {
            key: "details",
            label: t("logs.details"),
            render: (row) => row.details ?? "—",
          },
          {
            key: "createdAt",
            label: t("logs.date"),
            render: (row) => formatDate(row.createdAt),
          },
        ]}
        data={logs}
        emptyMessage={t("logs.noData")}
      />

      {totalPages > 1 && (
        <div className="flex items-center justify-between gap-4 flex-wrap">
          <p className="text-muted text-sm">
            {totalElements} {totalElements === 1 ? "entry" : "entries"}
          </p>
          <div className="flex gap-2">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setPage((p) => Math.max(0, p - 1))}
              disabled={page === 0 || loading}
            >
              Previous
            </Button>
            <span className="flex items-center px-3 text-sm text-muted">
              {page + 1} / {totalPages}
            </span>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
              disabled={page >= totalPages - 1 || loading}
            >
              Next
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
