"use client";

import React, { useState, useEffect, useCallback, useMemo } from "react";
import { useSearchParams } from "next/navigation";
import Table from "@/components/ui/Table";
import Input from "@/components/ui/Input";
import Badge from "@/components/ui/Badge";
import { TableSkeleton, PageHeaderSkeleton } from "@/components/ui/Skeleton";
import { useAuth } from "@/contexts/AuthContext";
import { useI18n } from "@/contexts/I18nContext";
import { fetchTransactions, type ApiAccountTransaction } from "@/lib/api";

function formatDate(createdAt: string): string {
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

function formatAmount(amount: number, type: string): number {
  return type === "WITHDRAW" ? -Number(amount) : Number(amount);
}

export default function TransactionsPage() {
  const { token } = useAuth();
  const { t } = useI18n();
  const [transactions, setTransactions] = useState<ApiAccountTransaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const searchParams = useSearchParams();
  const [search, setSearch] = useState(searchParams.get("q") || "");
  const [typeFilter, setTypeFilter] = useState<string>("all");

  const loadTransactions = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    setError(null);
    try {
      const data = await fetchTransactions(token);
      setTransactions(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load transactions");
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    loadTransactions();
  }, [loadTransactions]);

  useEffect(() => {
    const q = searchParams.get("q");
    if (q !== null) {
      setSearch(q);
    } else {
      setSearch("");
    }
  }, [searchParams]);

  const filtered = useMemo(() => {
    let list = [...transactions];
    if (typeFilter !== "all") {
      const want = typeFilter === "income" ? "DEPOSIT" : "WITHDRAW";
      list = list.filter((t) => t.type === want);
    }
    if (search.trim()) {
      const s = search.toLowerCase();
      list = list.filter(
        (tx) =>
          tx.userName?.toLowerCase().includes(s) ||
          tx.type?.toLowerCase().includes(s)
      );
    }
    return list;
  }, [transactions, search, typeFilter]);

  if (loading) {
    return (
      <div className="flex flex-col gap-6 w-full">
        <PageHeaderSkeleton />
        <TableSkeleton rows={6} columns={6} compact />
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col gap-6 w-full">
        <h2 className="text-xl font-semibold text-foreground">{t("transactions.title")}</h2>
        <p className="text-destructive">{error}</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6 w-full">
      <h2 className="text-xl font-semibold text-foreground">{t("transactions.title")}</h2>
      <p className="text-sm text-muted">
        History of deposits and withdrawals from the Deposit page.
      </p>
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="flex-1 max-w-xs">
          <Input
            placeholder={t("common.search")}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <select
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
          className="bg-background border border-border-card rounded-xl px-4 py-2.5 text-foreground text-sm outline-none focus:border-accent-blue max-w-[180px]"
        >
          <option value="all">All types</option>
          <option value="income">Deposit</option>
          <option value="expense">Withdraw</option>
        </select>
      </div>
      <Table<ApiAccountTransaction>
        keyExtractor={(row) => String(row.id)}
        columns={[
          { key: "userName", label: t("transactions.user"), render: (row) => row.userName || "—" },
          {
            key: "description",
            label: t("transactions.description"),
            render: (row) => (row.type === "DEPOSIT" ? "Deposit" : "Withdraw"),
          },
          {
            key: "type",
            label: t("transactions.type"),
            render: (row) => (
              <Badge variant={row.type === "DEPOSIT" ? "success" : "muted"}>
                {row.type === "DEPOSIT" ? "Deposit" : "Withdraw"}
              </Badge>
            ),
          },
          {
            key: "date",
            label: t("transactions.date"),
            render: (row) => formatDate(row.createdAt),
          },
          {
            key: "amount",
            label: t("transactions.amount"),
            render: (row) => {
              const amount = formatAmount(row.amount, row.type);
              return (
                <span className={amount < 0 ? "text-destructive" : "text-foreground"}>
                  {amount >= 0 ? "+" : ""}
                  {amount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} TND
                </span>
              );
            },
          },
          {
            key: "status",
            label: t("transactions.status"),
            render: () => <Badge variant="default">completed</Badge>,
          },
        ]}
        data={filtered}
        emptyMessage={t("common.noData")}
      />
    </div>
  );
}
