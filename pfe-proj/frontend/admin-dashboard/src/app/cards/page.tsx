"use client";

import React, { useState, useEffect, useCallback, useMemo } from "react";
import { useSearchParams } from "next/navigation";
import Table from "@/components/ui/Table";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import { TableSkeleton, PageHeaderSkeleton } from "@/components/ui/Skeleton";
import { useAuth } from "@/contexts/AuthContext";
import { useI18n } from "@/contexts/I18nContext";
import {
  fetchCards,
  fetchAdminUsers,
  issueCard,
  updateCard,
  updateCardStatus,
  type ApiCard,
  type ApiUser,
  type IssueCardResult,
} from "@/lib/api";

function displayName(u: ApiUser): string {
  const first = u.firstName?.trim() || "";
  const last = u.lastName?.trim() || "";
  if (first || last) return `${first} ${last}`.trim();
  return u.authenticator || "-";
}

function formatBalance(n: number | undefined): string {
  if (n == null) return "0.00";
  return Number(n).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function formatCardNumber(num: string): string {
  const s = num.replace(/\D/g, "");
  const g = s.match(/.{1,4}/g) || [];
  return g.join(" ");
}

export default function CardsPage() {
  const { token } = useAuth();
  const { t } = useI18n();
  const [cards, setCards] = useState<ApiCard[]>([]);
  const [users, setUsers] = useState<ApiUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const searchParams = useSearchParams();
  const [search, setSearch] = useState(searchParams.get("q") || "");
  const [showIssueModal, setShowIssueModal] = useState(false);
  const [issueForm, setIssueForm] = useState<{ userId: number; type: "physical" | "virtual" }>({
    userId: 0,
    type: "physical",
  });
  const [formError, setFormError] = useState<string | null>(null);
  const [formLoading, setFormLoading] = useState(false);
  const [createdCard, setCreatedCard] = useState<IssueCardResult | null>(null);
  const [editingCard, setEditingCard] = useState<ApiCard | null>(null);
  const [editForm, setEditForm] = useState<{ type: "physical" | "virtual"; balanceOrLimit: string }>({
    type: "physical",
    balanceOrLimit: "0",
  });
  const [confirmStatusCard, setConfirmStatusCard] = useState<{
    card: ApiCard;
    status: "active" | "blocked" | "frozen";
  } | null>(null);
  const [detailsCard, setDetailsCard] = useState<ApiCard | null>(null);

  const loadCards = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    setError(null);
    try {
      const [cardsData, usersData] = await Promise.all([
        fetchCards(token),
        fetchAdminUsers(token),
      ]);
      setCards(cardsData);
      setUsers(usersData);
    } catch (e) {
      setError(e instanceof Error ? e.message : t("cards.errorLoad"));
    } finally {
      setLoading(false);
    }
  }, [token, t]);

  useEffect(() => {
    loadCards();
  }, [loadCards]);

  useEffect(() => {
    const q = searchParams.get("q");
    if (q !== null) {
      setSearch(q);
    } else {
      setSearch("");
    }
  }, [searchParams]);

  const filtered = useMemo(() => {
    if (!search.trim()) return cards;
    const s = search.toLowerCase();
    return cards.filter(
      (c) =>
        c.userName?.toLowerCase().includes(s) ||
        c.last4.includes(s) ||
        c.type.toLowerCase().includes(s)
    );
  }, [cards, search]);

  const handleIssue = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token || !issueForm.userId) return;
    setFormError(null);
    setFormLoading(true);
    try {
      const result = await issueCard(token, {
        userId: issueForm.userId,
        type: issueForm.type,
      });
      setShowIssueModal(false);
      setIssueForm({ userId: 0, type: "physical" });
      setCreatedCard(result);
      await loadCards();
    } catch (e) {
      setFormError(e instanceof Error ? e.message : t("cards.errorIssue"));
    } finally {
      setFormLoading(false);
    }
  };

  const handleEditSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token || !editingCard) return;
    const balanceNum = parseFloat(editForm.balanceOrLimit);
    if (isNaN(balanceNum) || balanceNum < 0) return;
    const previous = { ...editingCard };
    setCards((prev) =>
      prev.map((c) =>
        c.id === editingCard.id
          ? {
              ...c,
              type: editForm.type,
              balanceOrLimit: balanceNum,
            }
          : c
      )
    );
    setEditingCard(null);
    try {
      const updated = await updateCard(token, editingCard.id, {
        type: editForm.type,
        balanceOrLimit: balanceNum,
      });
      setCards((prev) => prev.map((c) => (c.id === updated.id ? updated : c)));
    } catch {
      setCards((prev) => prev.map((c) => (c.id === previous.id ? previous : c)));
      await loadCards();
    }
  };

  const openEdit = (card: ApiCard) => {
    setEditingCard(card);
    setEditForm({
      type: card.type,
      balanceOrLimit: String(card.balanceOrLimit ?? 0),
    });
  };

  const setStatus = async (card: ApiCard, status: "active" | "blocked" | "frozen") => {
    if (!token) return;
    setConfirmStatusCard(null);
    try {
      const updated = await updateCardStatus(token, card.id, status);
      setCards((prev) => prev.map((c) => (c.id === updated.id ? updated : c)));
    } catch {
      await loadCards();
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col gap-6 w-full">
        <PageHeaderSkeleton />
        <TableSkeleton rows={5} columns={6} compact />
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col gap-6 w-full">
        <h2 className="text-xl font-semibold text-foreground">{t("sidebar.cards")}</h2>
        <p className="text-destructive text-sm">{error}</p>
        <Button variant="secondary" onClick={loadCards}>
          {t("cards.retry")}
        </Button>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6 w-full">
      <div className="flex flex-col sm:flex-row justify-between gap-4">
        <h2 className="text-xl font-semibold text-foreground">{t("sidebar.cards")}</h2>
        <div className="flex gap-2 flex-wrap">
          <div className="w-full sm:w-48">
            <Input
              placeholder={t("cards.searchPlaceholder")}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <Button onClick={() => setShowIssueModal(true)}>{t("cards.issueCard")}</Button>
        </div>
      </div>

      {showIssueModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-card border border-border-card rounded-2xl w-full max-w-md p-6 shadow-xl max-h-[90vh] overflow-y-auto">
            <h3 className="text-lg font-semibold text-foreground mb-4">{t("cards.issueCard")}</h3>
            <form onSubmit={handleIssue} className="flex flex-col gap-4">
              <label className="text-sm font-medium text-foreground">
                {t("cards.selectUser")}
              </label>
              <select
                className="w-full rounded-lg border border-border-input bg-background px-3 py-2 text-foreground"
                value={issueForm.userId || ""}
                onChange={(e) =>
                  setIssueForm((f) => ({ ...f, userId: Number(e.target.value) || 0 }))
                }
                required
              >
                <option value="">—</option>
                {users.map((u) => (
                  <option key={u.id} value={u.id}>
                    {displayName(u)} ({u.authenticator})
                  </option>
                ))}
              </select>
              <label className="text-sm font-medium text-foreground">{t("cards.type")}</label>
              <select
                className="w-full rounded-lg border border-border-input bg-background px-3 py-2 text-foreground"
                value={issueForm.type}
                onChange={(e) =>
                  setIssueForm((f) => ({
                    ...f,
                    type: e.target.value as "physical" | "virtual",
                  }))
                }
              >
                <option value="physical">{t("cards.physical")}</option>
                <option value="virtual">{t("cards.virtual")}</option>
              </select>
              {formError && <p className="text-destructive text-sm">{formError}</p>}
              <div className="flex gap-3 justify-end mt-2">
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => {
                    setShowIssueModal(false);
                    setFormError(null);
                  }}
                >
                  {t("common.cancel")}
                </Button>
                <Button type="submit" disabled={formLoading}>
                  {formLoading ? t("cards.issuing") : t("cards.issueCard")}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {createdCard && (createdCard.cardNumber != null || createdCard.cvc != null) && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-card border border-border-card rounded-2xl w-full max-w-md p-6 shadow-xl">
            <h3 className="text-lg font-semibold text-foreground mb-2">{t("cards.cardCreated")}</h3>
            <p className="text-muted text-sm mb-4">{t("cards.showOnceNote")}</p>
            <div className="space-y-2 mb-4">
              {createdCard.cardNumber && (
                <div>
                  <span className="text-sm text-muted">{t("cards.cardNumber")}: </span>
                  <span className="font-mono">{formatCardNumber(createdCard.cardNumber)}</span>
                </div>
              )}
              {createdCard.cvc && (
                <div>
                  <span className="text-sm text-muted">{t("cards.cvc")}: </span>
                  <span className="font-mono">{createdCard.cvc}</span>
                </div>
              )}
              <div>
                <span className="text-sm text-muted">{t("cards.expiry")}: </span>
                <span className="font-mono">{createdCard.expiry}</span>
              </div>
            </div>
            <Button onClick={() => setCreatedCard(null)}>{t("common.save")}</Button>
          </div>
        </div>
      )}

      {editingCard && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-card border border-border-card rounded-2xl w-full max-w-md p-6 shadow-xl">
            <h3 className="text-lg font-semibold text-foreground mb-4">{t("cards.edit")}</h3>
            <form onSubmit={handleEditSave} className="flex flex-col gap-4">
              <label className="text-sm font-medium text-foreground">{t("cards.type")}</label>
              <select
                className="w-full rounded-lg border border-border-input bg-background px-3 py-2 text-foreground"
                value={editForm.type}
                onChange={(e) =>
                  setEditForm((f) => ({ ...f, type: e.target.value as "physical" | "virtual" }))
                }
              >
                <option value="physical">{t("cards.physical")}</option>
                <option value="virtual">{t("cards.virtual")}</option>
              </select>
              <Input
                label={t("cards.balance")}
                type="number"
                min={0}
                step={0.01}
                value={editForm.balanceOrLimit}
                onChange={(e) => setEditForm((f) => ({ ...f, balanceOrLimit: e.target.value }))}
              />
              <div className="flex gap-3 justify-end">
                <Button type="button" variant="secondary" onClick={() => setEditingCard(null)}>
                  {t("common.cancel")}
                </Button>
                <Button type="submit">{t("common.save")}</Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {confirmStatusCard && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-card border border-border-card rounded-2xl w-full max-w-md p-6 shadow-xl">
            <h3 className="text-lg font-semibold text-foreground mb-2">
              {confirmStatusCard.status === "blocked"
                ? t("cards.confirmBlock")
                : t("cards.confirmFreeze")}
            </h3>
            <p className="text-muted text-sm mb-4">
              {confirmStatusCard.card.userName} •••• {confirmStatusCard.card.last4}
            </p>
            <div className="flex gap-3 justify-end">
              <Button
                variant="secondary"
                onClick={() => setConfirmStatusCard(null)}
              >
                {t("common.cancel")}
              </Button>
              <Button
                variant="danger"
                onClick={() => setStatus(confirmStatusCard.card, confirmStatusCard.status)}
              >
                {confirmStatusCard.status === "blocked" ? t("cards.block") : t("cards.freeze")}
              </Button>
            </div>
          </div>
        </div>
      )}

      {detailsCard && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-card border border-border-card rounded-2xl w-full max-w-md p-6 shadow-xl">
            <h3 className="text-lg font-semibold text-foreground mb-4">{t("cards.cardDetails")}</h3>
            <p className="text-muted text-sm mb-3">{detailsCard.userName} • {detailsCard.type}</p>
            <div className="space-y-3 mb-4">
              <div>
                <span className="text-sm text-muted">{t("cards.maskedNumber")}: </span>
                <span className="font-mono">**** **** **** {detailsCard.last4}</span>
              </div>
              <div>
                <span className="text-sm text-muted">{t("cards.expiry")}: </span>
                <span className="font-mono">{detailsCard.expiry}</span>
              </div>
              <div>
                <span className="text-sm text-muted">{t("cards.cvc")}: </span>
                <span className="text-muted text-sm italic">{t("cards.cvcNotStored")}</span>
              </div>
              <div>
                <span className="text-sm text-muted">{t("cards.balance")}: </span>
                <span className="font-mono">{formatBalance(detailsCard.balanceOrLimit)}</span>
              </div>
              <div>
                <span className="text-sm text-muted">{t("cards.status")}: </span>
                <Badge
                  variant={
                    detailsCard.status === "active"
                      ? "success"
                      : detailsCard.status === "blocked"
                        ? "danger"
                        : "warning"
                  }
                >
                  {detailsCard.status}
                </Badge>
              </div>
            </div>
            <div className="flex justify-end">
              <Button variant="secondary" onClick={() => setDetailsCard(null)}>
                {t("common.cancel")}
              </Button>
            </div>
          </div>
        </div>
      )}

      <Table<ApiCard>
        keyExtractor={(row) => String(row.id)}
        columns={[
          { key: "userName", label: t("cards.user") },
          { key: "type", label: t("cards.type") },
          { key: "last4", label: t("cards.last4") },
          { key: "expiry", label: t("cards.expiry") },
          {
            key: "balanceOrLimit",
            label: t("cards.balance"),
            render: (row) => formatBalance(row.balanceOrLimit),
          },
          {
            key: "status",
            label: t("cards.status"),
            render: (row) => (
              <Badge
                variant={
                  row.status === "active"
                    ? "success"
                    : row.status === "blocked"
                      ? "danger"
                      : "warning"
                }
              >
                {row.status}
              </Badge>
            ),
          },
          {
            key: "id",
            label: t("cards.actions"),
            render: (row) => (
              <div className="flex gap-2 flex-wrap">
                <Button size="sm" variant="secondary" onClick={() => setDetailsCard(row)}>
                  {t("cards.viewDetails")}
                </Button>
                <Button size="sm" variant="secondary" onClick={() => openEdit(row)}>
                  {t("cards.edit")}
                </Button>
                {row.status === "active" ? (
                  <>
                    <Button
                      size="sm"
                      variant="danger"
                      onClick={() => setConfirmStatusCard({ card: row, status: "blocked" })}
                    >
                      {t("cards.block")}
                    </Button>
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => setConfirmStatusCard({ card: row, status: "frozen" })}
                    >
                      {t("cards.freeze")}
                    </Button>
                  </>
                ) : row.status === "blocked" ? (
                  <Button
                    size="sm"
                    variant="primary"
                    onClick={() => setStatus(row, "active")}
                  >
                    {t("cards.unblock")}
                  </Button>
                ) : (
                  <Button
                    size="sm"
                    variant="primary"
                    onClick={() => setStatus(row, "active")}
                  >
                    {t("cards.unfreeze")}
                  </Button>
                )}
              </div>
            ),
          },
        ]}
        data={filtered}
      />
    </div>
  );
}
