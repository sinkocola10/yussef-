"use client";

import React, { useState, useEffect, useCallback } from "react";
import Table from "@/components/ui/Table";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import { Card } from "@/components/ui/Card";
import { TableSkeleton, CardFormSkeleton, PageHeaderSkeleton } from "@/components/ui/Skeleton";
import { useAuth } from "@/contexts/AuthContext";
import { useI18n } from "@/contexts/I18nContext";
import {
  fetchAgencies,
  createAgency,
  updateAgency,
  deleteAgency,
  type ApiAgency,
} from "@/lib/api";
import { GOVERNORATES, getGovernorateName } from "@/lib/governorates";

export default function AgenciesPage() {
  const { token } = useAuth();
  const { t } = useI18n();
  const [agencies, setAgencies] = useState<ApiAgency[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [editing, setEditing] = useState<ApiAgency | null>(null);
  const [isAdding, setIsAdding] = useState(false);
  const [form, setForm] = useState({
    code: "",
    name: "",
    governorateCode: "",
    address: "",
  });

  const loadAgencies = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    setError(null);
    try {
      const data = await fetchAgencies(token);
      setAgencies(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load agencies");
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    loadAgencies();
  }, [loadAgencies]);

  const openAdd = () => {
    setIsAdding(true);
    setEditing(null);
    setForm({ code: "", name: "", governorateCode: "", address: "" });
  };

  const openEdit = (row: ApiAgency) => {
    setEditing(row);
    setIsAdding(false);
    setForm({
      code: row.code,
      name: row.name,
      governorateCode: row.governorateCode,
      address: row.address || "",
    });
  };

  const save = async () => {
    if (!token) return;
    if (!form.code.trim() || !form.name.trim() || !form.governorateCode) {
      setError(t("agencies.validationRequired"));
      return;
    }
    try {
      setError(null);
      if (editing) {
        await updateAgency(token, editing.id, {
          code: form.code.trim(),
          name: form.name.trim(),
          governorateCode: form.governorateCode,
          address: form.address.trim() || undefined,
        });
      } else if (isAdding) {
        await createAgency(token, {
          code: form.code.trim(),
          name: form.name.trim(),
          governorateCode: form.governorateCode,
          address: form.address.trim() || undefined,
        });
      }
      setForm({ code: "", name: "", governorateCode: "", address: "" });
      setEditing(null);
      setIsAdding(false);
      await loadAgencies();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to save agency");
    }
  };

  const remove = async (id: number) => {
    if (!token) return;
    try {
      await deleteAgency(token, id);
      if (editing?.id === id) setEditing(null);
      await loadAgencies();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to delete agency");
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col gap-6 w-full">
        <PageHeaderSkeleton />
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <TableSkeleton rows={5} columns={5} compact />
          </div>
          <CardFormSkeleton />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col gap-6 w-full">
        <h2 className="text-xl font-semibold text-foreground">{t("agencies.title")}</h2>
        <p className="text-destructive">{error}</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6 w-full">
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-semibold text-foreground">{t("agencies.title")}</h2>
        <Button onClick={openAdd}>{t("agencies.addAgency")}</Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <Table<ApiAgency>
            keyExtractor={(row) => String(row.id)}
            columns={[
              { key: "code", label: t("agencies.code") },
              { key: "name", label: t("agencies.name") },
              {
                key: "governorateCode",
                label: t("agencies.governorate"),
                render: (row) => getGovernorateName(row.governorateCode),
              },
              { key: "address", label: t("agencies.address") },
              {
                key: "id",
                label: "",
                render: (row) => (
                  <div className="flex gap-2">
                    <Button size="sm" variant="ghost" onClick={() => openEdit(row)}>
                      {t("users.edit")}
                    </Button>
                    <Button size="sm" variant="danger" onClick={() => remove(row.id)}>
                      {t("common.delete")}
                    </Button>
                  </div>
                ),
              },
            ]}
            data={agencies}
          />
        </div>
        <Card className="h-fit">
          <h3 className="text-sm font-medium text-muted mb-4">
            {editing
              ? t("agencies.editAgency")
              : isAdding
                ? t("agencies.newAgency")
                : t("agencies.selectOrAdd")}
          </h3>
          <div className="flex flex-col gap-4">
            <Input
              label={t("agencies.code")}
              placeholder="e.g. AG-TUN-01"
              value={form.code}
              onChange={(e) => setForm((f) => ({ ...f, code: e.target.value }))}
            />
            <Input
              label={t("agencies.name")}
              placeholder={t("agencies.namePlaceholder")}
              value={form.name}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
            />
            <div>
              <label className="block text-sm font-medium text-foreground mb-1">
                {t("agencies.governorate")}
              </label>
              <select
                className="w-full rounded-lg border border-border-card bg-background px-3 py-2 text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-accent-blue"
                value={form.governorateCode}
                onChange={(e) => setForm((f) => ({ ...f, governorateCode: e.target.value }))}
              >
                <option value="">{t("agencies.selectGovernorate")}</option>
                {GOVERNORATES.map((g) => (
                  <option key={g.code} value={g.code}>
                    {g.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex flex-wrap gap-2">
              {GOVERNORATES.map((g) => (
                <button
                  key={g.code}
                  type="button"
                  onClick={() => setForm((f) => ({ ...f, governorateCode: g.code }))}
                  className={`px-2 py-1 rounded text-xs font-medium transition-colors ${
                    form.governorateCode === g.code
                      ? "bg-accent-blue text-white"
                      : "bg-card text-muted hover:bg-border-card hover:text-foreground"
                  }`}
                >
                  {g.name}
                </button>
              ))}
            </div>
            <Input
              label={t("agencies.address")}
              placeholder={t("agencies.addressPlaceholder")}
              value={form.address}
              onChange={(e) => setForm((f) => ({ ...f, address: e.target.value }))}
            />
            {(editing || isAdding) && (
              <Button onClick={save}>{t("common.save")}</Button>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}
