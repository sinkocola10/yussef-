"use client";

import React, { useState, useEffect, useCallback, useMemo } from "react";
import Table from "@/components/ui/Table";
import Input from "@/components/ui/Input";
import Badge from "@/components/ui/Badge";
import { TableSkeleton, PageHeaderSkeleton } from "@/components/ui/Skeleton";
import { useAuth } from "@/contexts/AuthContext";
import { useI18n } from "@/contexts/I18nContext";
import { fetchTransfers, type ApiTransfer } from "@/lib/api";

function formatDate(createdAt: string | null): string {
  if (!createdAt) return "—";
  try {
    const d = new Date(createdAt);
    return d.toLocaleDateString(undefined, {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return createdAt;
  }
}

export default function TransfersPage() {
  const { token } = useAuth();
  const { t } = useI18n();
  const [transfers, setTransfers] = useState<ApiTransfer[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");

  const loadTransfers = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    setError(null);
    try {
      const data = await fetchTransfers(token);
      setTransfers(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load transfers");
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    loadTransfers();
  }, [loadTransfers]);

  const filtered = useMemo(() => {
    let list = [...transfers];
    if (search.trim()) {
      const s = search.toLowerCase();
      list = list.filter(
        (tr) =>
          tr.fromUserName?.toLowerCase().includes(s) ||
          tr.toUserName?.toLowerCase().includes(s)
      );
    }
    return list;
  }, [transfers, search]);

  if (loading) {
    return (
      <div className="flex flex-col gap-6 w-full">
        <PageHeaderSkeleton />
        <TableSkeleton rows={6} columns={5} compact />
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col gap-6 w-full">
        <h2 className="text-xl font-semibold text-foreground">{t("transfers.title")}</h2>
        <div className="rounded-xl border border-border-card bg-card p-6 text-destructive">
          {error}
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6 w-full">
      <h2 className="text-xl font-semibold text-foreground">{t("transfers.title")}</h2>
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="flex-1 max-w-xs">
          <Input
            placeholder={t("transfers.searchPlaceholder") ?? "Search by sender or recipient..."}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>
      <Table<ApiTransfer>
        keyExtractor={(row) => String(row.id)}
        columns={[
          {
            key: "fromUserName",
            label: t("transfers.from") ?? "From",
            render: (row) => row.fromUserName,
          },
          {
            key: "toUserName",
            label: t("transfers.to") ?? "To",
            render: (row) => row.toUserName,
          },
          {
            key: "amount",
            label: t("transfers.amount") ?? "Amount",
            render: (row) =>
              `${Number(row.amount).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 3 })} TND`,
          },
          {
            key: "createdAt",
            label: t("transfers.date") ?? "Date",
            render: (row) => formatDate(row.createdAt),
          },
          {
            key: "status",
            label: t("transfers.status") ?? "Status",
            render: () => (
              <Badge variant="success">{t("transfers.statusCompleted") ?? "Completed"}</Badge>
            ),
          },
        ]}
        data={filtered}
      />
    </div>
  );
}
