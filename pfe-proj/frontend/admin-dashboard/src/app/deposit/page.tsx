"use client";

import React, { useState, useEffect, useCallback } from "react";
import Table from "@/components/ui/Table";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import { TableSkeleton, PageHeaderSkeleton } from "@/components/ui/Skeleton";
import { useAuth } from "@/contexts/AuthContext";
import { useI18n } from "@/contexts/I18nContext";
import {
  fetchAccounts,
  deposit,
  withdraw,
  type ApiUserAccount,
} from "@/lib/api";

function formatBalance(n: number): string {
  return Number(n).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export default function DepositPage() {
  const { token } = useAuth();
  const { t } = useI18n();
  const [accounts, setAccounts] = useState<ApiUserAccount[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actionModal, setActionModal] = useState<{
    account: ApiUserAccount;
    type: "deposit" | "withdraw";
  } | null>(null);
  const [amount, setAmount] = useState("");
  const [formError, setFormError] = useState<string | null>(null);
  const [formLoading, setFormLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const loadAccounts = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    setError(null);
    try {
      const data = await fetchAccounts(token);
      setAccounts(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : t("deposit.errorLoad"));
    } finally {
      setLoading(false);
    }
  }, [token, t]);

  useEffect(() => {
    loadAccounts();
  }, [loadAccounts]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token || !actionModal) return;
    const num = parseFloat(amount);
    if (isNaN(num) || num <= 0) {
      setFormError(t("deposit.invalidAmount"));
      return;
    }
    if (actionModal.type === "withdraw" && num > actionModal.account.balance) {
      setFormError(t("deposit.insufficientBalance"));
      return;
    }
    setFormError(null);
    setFormLoading(true);
    try {
      if (actionModal.type === "deposit") {
        await deposit(token, actionModal.account.userId, num);
        setSuccessMessage(t("deposit.depositSuccess"));
      } else {
        await withdraw(token, actionModal.account.userId, num);
        setSuccessMessage(t("deposit.withdrawSuccess"));
      }
      setActionModal(null);
      setAmount("");
      await loadAccounts();
    } catch (e) {
      setFormError(e instanceof Error ? e.message : (actionModal.type === "deposit" ? t("deposit.errorDeposit") : t("deposit.errorWithdraw")));
    } finally {
      setFormLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col gap-6 w-full">
        <PageHeaderSkeleton />
        <TableSkeleton rows={5} columns={4} compact />
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col gap-6 w-full">
        <h2 className="text-xl font-semibold text-foreground">{t("deposit.title")}</h2>
        <p className="text-destructive text-sm">{error}</p>
        <Button variant="secondary" onClick={loadAccounts}>
          {t("cards.retry")}
        </Button>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6 w-full">
      <h2 className="text-xl font-semibold text-foreground">{t("deposit.title")}</h2>
      {successMessage && (
        <p className="text-green-600 dark:text-green-400 text-sm bg-green-50 dark:bg-green-950/30 px-3 py-2 rounded-lg">
          {successMessage}
        </p>
      )}
      <Table<ApiUserAccount>
        keyExtractor={(row) => String(row.userId)}
        columns={[
          { key: "userName", label: t("deposit.user") },
          { key: "userId", label: "ID" },
          {
            key: "balance",
            label: t("deposit.balance"),
            render: (row) => formatBalance(row.balance),
          },
          {
            key: "userId",
            label: t("cards.actions"),
            render: (row) => (
              <div className="flex gap-2 flex-wrap">
                <Button
                  size="sm"
                  variant="primary"
                  onClick={() => setActionModal({ account: row, type: "deposit" })}
                >
                  {t("deposit.addMoney")}
                </Button>
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => setActionModal({ account: row, type: "withdraw" })}
                  disabled={row.balance <= 0}
                >
                  {t("deposit.takeMoney")}
                </Button>
              </div>
            ),
          },
        ]}
        data={accounts}
      />

      {actionModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-card border border-border-card rounded-2xl w-full max-w-md p-6 shadow-xl">
            <h3 className="text-lg font-semibold text-foreground mb-2">
              {actionModal.type === "deposit"
                ? t("deposit.addMoney")
                : t("deposit.takeMoney")}
            </h3>
            <p className="text-muted text-sm mb-4">
              {actionModal.account.userName} — {t("deposit.balance")}: {formatBalance(actionModal.account.balance)}
            </p>
            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              <Input
                label={t("deposit.amount")}
                type="number"
                min={0}
                step={0.01}
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="0.00"
              />
              {formError && <p className="text-destructive text-sm">{formError}</p>}
              <div className="flex gap-3 justify-end">
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => {
                    setActionModal(null);
                    setAmount("");
                    setFormError(null);
                  }}
                >
                  {t("common.cancel")}
                </Button>
                <Button type="submit" disabled={formLoading}>
                  {actionModal.type === "deposit" ? t("deposit.addMoney") : t("deposit.takeMoney")}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
