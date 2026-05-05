"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Table from "@/components/ui/Table";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import { TableSkeleton } from "@/components/ui/Skeleton";
import { NumericKeypadPassword } from "@/components/auth/NumericKeypadPassword";
import { useI18n } from "@/contexts/I18nContext";
import { useAuth } from "@/contexts/AuthContext";
import {
  fetchAdminUsers,
  createAdminUser,
  updateAdminUser,
  deleteAdminUser,
  fetchAgencies,
  type ApiUser,
} from "@/lib/api";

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

function displayName(u: ApiUser): string {
  const first = u.firstName?.trim() || "";
  const last = u.lastName?.trim() || "";
  if (first || last) return `${first} ${last}`.trim();
  return u.authenticator || "-";
}

const emptyForm = {
  firstName: "",
  lastName: "",
  email: "",
  phone: "",
  address: "",
  password: "",
  masterAgencyId: undefined as number | undefined,
};

export default function UsersPage() {
  const router = useRouter();
  const { t } = useI18n();
  const { token, user: authUser } = useAuth();
  const [users, setUsers] = useState<ApiUser[]>([]);
  const [agencies, setAgencies] = useState<{ id: number; name: string }[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const searchParams = useSearchParams();
  const [search, setSearch] = useState(searchParams.get("q") || "");
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingUser, setEditingUser] = useState<ApiUser | null>(null);
  const [deletingUser, setDeletingUser] = useState<ApiUser | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [formLoading, setFormLoading] = useState(false);
  const [form, setForm] = useState(emptyForm);

  const loadUsers = useCallback(async () => {
    if (!token) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const [usersData, agenciesData] = await Promise.all([
        fetchAdminUsers(token),
        fetchAgencies(token),
      ]);
      setUsers(usersData);
      setAgencies(agenciesData.map((a) => ({ id: a.id, name: a.name })));
    } catch (e) {
      setError(e instanceof Error ? e.message : t("users.error"));
    } finally {
      setLoading(false);
    }
  }, [token, t]);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  useEffect(() => {
    const q = searchParams.get("q");
    if (q !== null) {
      setSearch(q);
    } else {
      setSearch("");
    }
  }, [searchParams]);

  const filtered = useMemo(() => {
    if (!search.trim()) return users;
    const s = search.toLowerCase();
    return users.filter(
      (u) =>
        u.authenticator?.toLowerCase().includes(s) ||
        u.role?.toLowerCase().includes(s) ||
        u.firstName?.toLowerCase().includes(s) ||
        u.lastName?.toLowerCase().includes(s) ||
        u.email?.toLowerCase().includes(s) ||
        u.phone?.toLowerCase().includes(s) ||
        u.masterAgencyName?.toLowerCase().includes(s)
    );
  }, [users, search]);

  const openEdit = (u: ApiUser) => {
    setEditingUser(u);
    setForm({
      firstName: u.firstName || "",
      lastName: u.lastName || "",
      email: u.email || "",
      phone: u.phone || "",
      address: u.address || "",
      password: "",
      masterAgencyId: u.masterAgencyId ?? undefined,
    });
    setFormError(null);
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    if (!/^\d+$/.test(form.password) || form.password.length < 6) {
      setFormError("Password must be at least 6 digits (numbers only)");
      return;
    }
    setFormError(null);
    setFormLoading(true);
    try {
      await createAdminUser(token, {
        firstName: form.firstName.trim(),
        lastName: form.lastName.trim(),
        email: form.email.trim() || undefined,
        phone: form.phone.trim() || undefined,
        address: form.address.trim() || undefined,
        password: form.password,
        role: "USER",
        masterAgencyId: form.masterAgencyId,
      });
      setShowAddModal(false);
      setForm(emptyForm);
      loadUsers();
    } catch (e) {
      setFormError(e instanceof Error ? e.message : "Failed to create user");
    } finally {
      setFormLoading(false);
    }
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token || !editingUser) return;
    if (form.password && (!/^\d+$/.test(form.password) || form.password.length < 6)) {
      setFormError("Password must be at least 6 digits (numbers only)");
      return;
    }
    setFormError(null);
    setFormLoading(true);
    try {
      const payload: Parameters<typeof updateAdminUser>[2] = {
        firstName: form.firstName.trim(),
        lastName: form.lastName.trim(),
        email: form.email.trim() || undefined,
        phone: form.phone.trim() || undefined,
        address: form.address.trim() || undefined,
        role: editingUser.role,
        masterAgencyId: form.masterAgencyId,
      };
      if (form.password.trim().length >= 6) {
        payload.password = form.password.trim();
      }
      await updateAdminUser(token, editingUser.id, payload);
      setEditingUser(null);
      setForm(emptyForm);
      loadUsers();
    } catch (e) {
      setFormError(e instanceof Error ? e.message : "Failed to update user");
    } finally {
      setFormLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!token || !deletingUser) return;
    setFormLoading(true);
    try {
      await deleteAdminUser(token, deletingUser.id);
      setDeletingUser(null);
      loadUsers();
    } catch (e) {
      setFormError(e instanceof Error ? e.message : "Failed to delete user");
    } finally {
      setFormLoading(false);
    }
  };

  const isCurrentUser = (u: ApiUser) => authUser && String(u.authenticator) === String(authUser.authenticator);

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
        <h2 className="text-xl font-semibold text-foreground">{t("users.title")}</h2>
        <p className="text-danger text-sm">{error}</p>
        <Button variant="secondary" onClick={loadUsers}>
          Retry
        </Button>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6 w-full">
      <div className="flex flex-col sm:flex-row justify-between gap-4">
        <h2 className="text-xl font-semibold text-foreground">{t("users.title")}</h2>
        <div className="flex flex-wrap items-center gap-3">
          <Button onClick={() => setShowAddModal(true)}>{t("users.addUser")}</Button>
          <div className="w-full sm:w-64">
            <Input
              placeholder={t("users.searchPlaceholder")}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>
      </div>

      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-card border border-border-card rounded-2xl w-full max-w-md p-6 shadow-xl max-h-[90vh] overflow-y-auto">
            <h3 className="text-lg font-semibold text-foreground mb-4">{t("users.addUser")}</h3>
            <form onSubmit={handleCreate} className="flex flex-col gap-4">
              <Input
                label={t("users.firstName")}
                value={form.firstName}
                onChange={(e) => setForm((f) => ({ ...f, firstName: e.target.value }))}
                required
              />
              <Input
                label={t("users.lastName")}
                value={form.lastName}
                onChange={(e) => setForm((f) => ({ ...f, lastName: e.target.value }))}
                required
              />
              <Input
                label={t("users.email")}
                type="email"
                value={form.email}
                onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
              />
              <Input
                label={t("users.phone")}
                value={form.phone}
                onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
              />
              <Input
                label={t("users.address")}
                value={form.address}
                onChange={(e) => setForm((f) => ({ ...f, address: e.target.value }))}
              />
              <div>
                <label className="block text-sm font-medium text-foreground mb-1">
                  {t("users.agency")}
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
                label={t("users.password")}
                value={form.password}
                onChange={(v) => setForm((f) => ({ ...f, password: v }))}
                placeholder={t("users.passwordPlaceholder")}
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
                  {formLoading ? t("users.creating") : t("users.createUser")}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {editingUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-card border border-border-card rounded-2xl w-full max-w-md p-6 shadow-xl max-h-[90vh] overflow-y-auto">
            <h3 className="text-lg font-semibold text-foreground mb-4">{t("users.editUser")}</h3>
            <form onSubmit={handleUpdate} className="flex flex-col gap-4">
              <Input
                label={t("users.firstName")}
                value={form.firstName}
                onChange={(e) => setForm((f) => ({ ...f, firstName: e.target.value }))}
                required
              />
              <Input
                label={t("users.lastName")}
                value={form.lastName}
                onChange={(e) => setForm((f) => ({ ...f, lastName: e.target.value }))}
                required
              />
              <Input
                label={t("users.email")}
                type="email"
                value={form.email}
                onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
              />
              <Input
                label={t("users.phone")}
                value={form.phone}
                onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
              />
              <Input
                label={t("users.address")}
                value={form.address}
                onChange={(e) => setForm((f) => ({ ...f, address: e.target.value }))}
              />
              <div>
                <label className="block text-sm font-medium text-foreground mb-1">
                  {t("users.agency")}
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
                label={t("users.password")}
                value={form.password}
                onChange={(v) => setForm((f) => ({ ...f, password: v }))}
                placeholder={t("users.passwordPlaceholder")}
              />
              {formError && <p className="text-danger text-sm">{formError}</p>}
              <div className="flex gap-3 justify-end mt-2">
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => {
                    setEditingUser(null);
                    setFormError(null);
                  }}
                >
                  {t("common.cancel")}
                </Button>
                <Button type="submit" disabled={formLoading}>
                  {formLoading ? t("users.saving") : t("users.saveChanges")}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {deletingUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-card border border-border-card rounded-2xl w-full max-w-md p-6 shadow-xl">
            <h3 className="text-lg font-semibold text-foreground mb-2">{t("users.deleteUser")}</h3>
            <p className="text-muted text-sm mb-4">{t("users.confirmDelete")}</p>
            <p className="text-foreground font-medium mb-4">{displayName(deletingUser)}</p>
            {formError && <p className="text-danger text-sm mb-4">{formError}</p>}
            <div className="flex gap-3 justify-end">
              <Button
                variant="secondary"
                onClick={() => {
                  setDeletingUser(null);
                  setFormError(null);
                }}
              >
                {t("common.cancel")}
              </Button>
              <Button variant="danger" onClick={handleDelete} disabled={formLoading}>
                {formLoading ? t("users.deleting") : t("users.deleteUser")}
              </Button>
            </div>
          </div>
        </div>
      )}

      <Table<ApiUser>
        keyExtractor={(row) => String(row.id)}
        columns={[
          {
            key: "name",
            label: t("users.name"),
            render: (row) => <span className="font-medium">{displayName(row)}</span>,
          },
          { key: "authenticator", label: t("users.authenticator") },
          { key: "email", label: t("users.email"), render: (row) => row.email || "—" },
          { key: "phone", label: t("users.phone"), render: (row) => row.phone || "—" },
          {
            key: "agency",
            label: t("users.agency"),
            render: (row) => row.masterAgencyName ?? "—",
          },
          { key: "role", label: t("users.role") },
          {
            key: "createdAt",
            label: t("users.createdAt"),
            render: (row) => formatCreatedAt(row.createdAt),
          },
          {
            key: "actions",
            label: "",
            render: (row) => (
              <div className="flex gap-2" onClick={(e) => e.stopPropagation()}>
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => router.push(`/users/${row.id}`)}
                >
                  {t("common.view")}
                </Button>
                <Button size="sm" variant="secondary" onClick={() => openEdit(row)}>
                  {t("users.edit")}
                </Button>
                <Button
                  size="sm"
                  variant="danger"
                  onClick={() => setDeletingUser(row)}
                  disabled={!!isCurrentUser(row)}
                >
                  {t("users.deleteUser")}
                </Button>
              </div>
            ),
          },
        ]}
        data={filtered}
        emptyMessage={t("common.noData")}
        onRowClick={(row) => router.push(`/users/${row.id}`)}
      />
    </div>
  );
}
