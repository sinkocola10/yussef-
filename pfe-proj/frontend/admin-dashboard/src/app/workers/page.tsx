"use client";

import React, { useCallback, useEffect, useState } from "react";
import Table from "@/components/ui/Table";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import Badge from "@/components/ui/Badge";
import { TableSkeleton } from "@/components/ui/Skeleton";
import { NumericKeypadPassword } from "@/components/auth/NumericKeypadPassword";
import { useI18n } from "@/contexts/I18nContext";
import { useAuth } from "@/contexts/AuthContext";
import {
  fetchWorkers,
  createWorker,
  updateWorker,
  deleteWorker,
  fetchAdminRoles,
  fetchAgencies,
  type ApiWorker,
} from "@/lib/api";
import { ROLE_LABELS, type AdminRole } from "@/lib/rbac";

function formatCreatedAt(createdAt: string): string {
  if (!createdAt) return "";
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

function displayName(w: ApiWorker): string {
  const first = w.firstName?.trim() || "";
  const last = w.lastName?.trim() || "";
  if (first || last) return `${first} ${last}`.trim();
  return w.authenticator || "-";
}

function roleLabel(role: string): string {
  return ROLE_LABELS[role as AdminRole] ?? role;
}

function roleBadgeVariant(role: string): "default" | "success" | "warning" | "danger" {
  switch (role) {
    case "SUPER_ADMIN":
      return "danger";
    case "CHEF_AGENCE":
      return "warning";
    case "CHARGE":
      return "success";
    case "FRONT_OFFICE":
      return "default";
    default:
      return "default";
  }
}

const emptyForm = {
  firstName: "",
  lastName: "",
  email: "",
  phone: "",
  password: "",
  role: "",
  masterAgencyId: undefined as number | undefined,
};

export default function WorkersPage() {
  const { t } = useI18n();
  const { token, user: authUser } = useAuth();
  const [workers, setWorkers] = useState<ApiWorker[]>([]);
  const [roles, setRoles] = useState<string[]>([]);
  const [agencies, setAgencies] = useState<{ id: number; name: string }[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingWorker, setEditingWorker] = useState<ApiWorker | null>(null);
  const [deletingWorker, setDeletingWorker] = useState<ApiWorker | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [formLoading, setFormLoading] = useState(false);
  const [form, setForm] = useState(emptyForm);

  const loadData = useCallback(async () => {
    if (!token) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const [workersData, rolesData, agenciesData] = await Promise.all([
        fetchWorkers(token),
        fetchAdminRoles(token),
        fetchAgencies(token),
      ]);
      setWorkers(workersData);
      setRoles(rolesData);
      setAgencies(agenciesData.map((a) => ({ id: a.id, name: a.name })));
    } catch (e) {
      setError(e instanceof Error ? e.message : t("workers.error"));
    } finally {
      setLoading(false);
    }
  }, [token, t]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const filtered = workers;

  const openEdit = (w: ApiWorker) => {
    setEditingWorker(w);
    setForm({
      firstName: w.firstName || "",
      lastName: w.lastName || "",
      email: w.email || "",
      phone: w.phone || "",
      password: "",
      role: w.role || "",
      masterAgencyId: w.masterAgencyId ?? undefined,
    });
    setFormError(null);
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    if (!/^\d+$/.test(form.password) || form.password.length < 6) {
      setFormError(t("workers.passwordError"));
      return;
    }
    if (!form.role) {
      setFormError(t("workers.roleRequired"));
      return;
    }
    setFormError(null);
    setFormLoading(true);
    try {
      await createWorker(token, {
        firstName: form.firstName.trim(),
        lastName: form.lastName.trim(),
        email: form.email.trim() || undefined,
        phone: form.phone.trim() || undefined,
        password: form.password,
        role: form.role,
        masterAgencyId: form.masterAgencyId,
      });
      setShowAddModal(false);
      setForm(emptyForm);
      loadData();
    } catch (e) {
      setFormError(e instanceof Error ? e.message : t("workers.createError"));
    } finally {
      setFormLoading(false);
    }
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token || !editingWorker) return;
    if (form.password && (!/^\d+$/.test(form.password) || form.password.length < 6)) {
      setFormError(t("workers.passwordError"));
      return;
    }
    if (!form.role) {
      setFormError(t("workers.roleRequired"));
      return;
    }
    setFormError(null);
    setFormLoading(true);
    try {
      await updateWorker(token, editingWorker.id, {
        firstName: form.firstName.trim(),
        lastName: form.lastName.trim(),
        email: form.email.trim() || undefined,
        phone: form.phone.trim() || undefined,
        password: form.password.trim() || undefined,
        role: form.role,
        masterAgencyId: form.masterAgencyId,
      });
      setEditingWorker(null);
      setForm(emptyForm);
      loadData();
    } catch (e) {
      setFormError(e instanceof Error ? e.message : t("workers.updateError"));
    } finally {
      setFormLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!token || !deletingWorker) return;
    setFormLoading(true);
    try {
      await deleteWorker(token, deletingWorker.id);
      setDeletingWorker(null);
      loadData();
    } catch (e) {
      setFormError(e instanceof Error ? e.message : t("workers.deleteError"));
    } finally {
      setFormLoading(false);
    }
  };

  const isCurrentUser = (w: ApiWorker) =>
    authUser && String(w.authenticator) === String(authUser.authenticator);

  if (loading) {
    return (
      <TableSkeleton
        rows={6}
        columns={7}
        showHeader
        showSearch
        showAddButton
      />
    );
  }

  if (error) {
    return (
      <div className="flex flex-col gap-6 w-full">
        <h2 className="text-xl font-semibold text-foreground">{t("workers.title")}</h2>
        <p className="text-danger text-sm">{error}</p>
        <Button variant="secondary" onClick={loadData}>
          {t("common.retry") || "Retry"}
        </Button>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6 w-full">
      <div className="flex flex-col sm:flex-row justify-between gap-4">
        <h2 className="text-xl font-semibold text-foreground">{t("workers.title")}</h2>
        <div className="flex flex-wrap items-center gap-3">
          <Button onClick={() => { setShowAddModal(true); setForm(emptyForm); setFormError(null); }}>
            {t("workers.addWorker")}
          </Button>
        </div>
      </div>

      {/* Add Worker Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-card border border-border-card rounded-2xl w-full max-w-md p-6 shadow-xl max-h-[90vh] overflow-y-auto">
            <h3 className="text-lg font-semibold text-foreground mb-4">{t("workers.addWorker")}</h3>
            <form onSubmit={handleCreate} className="flex flex-col gap-4">
              <Input
                label={t("workers.firstName")}
                value={form.firstName}
                onChange={(e) => setForm((f) => ({ ...f, firstName: e.target.value }))}
                required
              />
              <Input
                label={t("workers.lastName")}
                value={form.lastName}
                onChange={(e) => setForm((f) => ({ ...f, lastName: e.target.value }))}
                required
              />
              <Input
                label={t("workers.email")}
                type="email"
                value={form.email}
                onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
              />
              <Input
                label={t("workers.phone")}
                value={form.phone}
                onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
              />
              <div>
                <label className="block text-sm font-medium text-foreground mb-1">
                  {t("workers.role")}
                </label>
                <select
                  className="w-full rounded-lg border border-border-card bg-background px-3 py-2 text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-accent-blue"
                  value={form.role}
                  onChange={(e) => setForm((f) => ({ ...f, role: e.target.value }))}
                  required
                >
                  <option value="">— {t("workers.selectRole")} —</option>
                  {roles.map((r) => (
                    <option key={r} value={r}>
                      {roleLabel(r)}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground mb-1">
                  {t("workers.agency")}
                </label>
                <select
                  className="w-full rounded-lg border border-border-card bg-background px-3 py-2 text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-accent-blue"
                  value={form.masterAgencyId ?? ""}
                  onChange={(e) =>
                    setForm((f) => ({
                      ...f,
                      masterAgencyId: e.target.value ? Number(e.target.value) : undefined,
                    }))
                  }
                >
                  <option value="">—</option>
                  {agencies.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.name}
                    </option>
                  ))}
                </select>
              </div>
              <NumericKeypadPassword
                label={t("workers.password")}
                value={form.password}
                onChange={(v) => setForm((f) => ({ ...f, password: v }))}
                placeholder={t("workers.passwordPlaceholder")}
                required
              />
              {formError && <p className="text-danger text-sm">{formError}</p>}
              <div className="flex gap-3 justify-end mt-2">
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => {
                    setShowAddModal(false);
                    setFormError(null);
                  }}
                >
                  {t("common.cancel")}
                </Button>
                <Button type="submit" disabled={formLoading}>
                  {formLoading ? t("workers.creating") : t("workers.createWorker")}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Worker Modal */}
      {editingWorker && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-card border border-border-card rounded-2xl w-full max-w-md p-6 shadow-xl max-h-[90vh] overflow-y-auto">
            <h3 className="text-lg font-semibold text-foreground mb-4">{t("workers.editWorker")}</h3>
            <form onSubmit={handleUpdate} className="flex flex-col gap-4">
              <Input
                label={t("workers.firstName")}
                value={form.firstName}
                onChange={(e) => setForm((f) => ({ ...f, firstName: e.target.value }))}
                required
              />
              <Input
                label={t("workers.lastName")}
                value={form.lastName}
                onChange={(e) => setForm((f) => ({ ...f, lastName: e.target.value }))}
                required
              />
              <Input
                label={t("workers.email")}
                type="email"
                value={form.email}
                onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
              />
              <Input
                label={t("workers.phone")}
                value={form.phone}
                onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
              />
              <div>
                <label className="block text-sm font-medium text-foreground mb-1">
                  {t("workers.role")}
                </label>
                <select
                  className="w-full rounded-lg border border-border-card bg-background px-3 py-2 text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-accent-blue"
                  value={form.role}
                  onChange={(e) => setForm((f) => ({ ...f, role: e.target.value }))}
                  required
                >
                  <option value="">— {t("workers.selectRole")} —</option>
                  {roles.map((r) => (
                    <option key={r} value={r}>
                      {roleLabel(r)}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground mb-1">
                  {t("workers.agency")}
                </label>
                <select
                  className="w-full rounded-lg border border-border-card bg-background px-3 py-2 text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-accent-blue"
                  value={form.masterAgencyId ?? ""}
                  onChange={(e) =>
                    setForm((f) => ({
                      ...f,
                      masterAgencyId: e.target.value ? Number(e.target.value) : undefined,
                    }))
                  }
                >
                  <option value="">—</option>
                  {agencies.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.name}
                    </option>
                  ))}
                </select>
              </div>
              <NumericKeypadPassword
                label={t("workers.password")}
                value={form.password}
                onChange={(v) => setForm((f) => ({ ...f, password: v }))}
                placeholder={t("workers.passwordPlaceholderOptional")}
              />
              {formError && <p className="text-danger text-sm">{formError}</p>}
              <div className="flex gap-3 justify-end mt-2">
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => {
                    setEditingWorker(null);
                    setFormError(null);
                  }}
                >
                  {t("common.cancel")}
                </Button>
                <Button type="submit" disabled={formLoading}>
                  {formLoading ? t("workers.saving") : t("workers.saveChanges")}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deletingWorker && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-card border border-border-card rounded-2xl w-full max-w-md p-6 shadow-xl">
            <h3 className="text-lg font-semibold text-foreground mb-2">{t("workers.deleteWorker")}</h3>
            <p className="text-muted text-sm mb-4">{t("workers.confirmDelete")}</p>
            <p className="text-foreground font-medium mb-4">{displayName(deletingWorker)}</p>
            {formError && <p className="text-danger text-sm mb-4">{formError}</p>}
            <div className="flex gap-3 justify-end">
              <Button
                variant="secondary"
                onClick={() => {
                  setDeletingWorker(null);
                  setFormError(null);
                }}
              >
                {t("common.cancel")}
              </Button>
              <Button variant="danger" onClick={handleDelete} disabled={formLoading}>
                {formLoading ? t("workers.deleting") : t("workers.deleteWorker")}
              </Button>
            </div>
          </div>
        </div>
      )}

      <Table<ApiWorker>
        keyExtractor={(row) => String(row.id)}
        columns={[
          {
            key: "name",
            label: t("workers.name"),
            render: (row) => <span className="font-medium">{displayName(row)}</span>,
          },
          { key: "authenticator", label: t("workers.authenticator") },
          {
            key: "role",
            label: t("workers.role"),
            render: (row) => (
              <Badge variant={roleBadgeVariant(row.role)}>
                {roleLabel(row.role)}
              </Badge>
            ),
          },
          { key: "email", label: t("workers.email"), render: (row) => row.email || "—" },
          {
            key: "agency",
            label: t("workers.agency"),
            render: (row) => row.masterAgencyName ?? "—",
          },
          {
            key: "createdAt",
            label: t("workers.createdAt"),
            render: (row) => formatCreatedAt(row.createdAt),
          },
          {
            key: "actions",
            label: "",
            render: (row) => (
              <div className="flex gap-2" onClick={(e) => e.stopPropagation()}>
                <Button size="sm" variant="secondary" onClick={() => openEdit(row)}>
                  {t("workers.edit")}
                </Button>
                <Button
                  size="sm"
                  variant="danger"
                  onClick={() => setDeletingWorker(row)}
                  disabled={!!isCurrentUser(row)}
                >
                  {t("workers.deleteWorker")}
                </Button>
              </div>
            ),
          },
        ]}
        data={filtered}
        emptyMessage={t("common.noData")}
      />
    </div>
  );
}
