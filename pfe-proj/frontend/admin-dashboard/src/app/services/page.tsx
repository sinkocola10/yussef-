"use client";

import React, { useState, useEffect, useCallback } from "react";
import Table from "@/components/ui/Table";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import { Card } from "@/components/ui/Card";
import { TableSkeleton, CardFormSkeleton, PageHeaderSkeleton } from "@/components/ui/Skeleton";
import { useAuth } from "@/contexts/AuthContext";
import {
  fetchServices,
  createService,
  updateService,
  deleteService,
  type ApiService,
} from "@/lib/api";

export default function ServicesPage() {
  const { token } = useAuth();
  const [services, setServices] = useState<ApiService[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [editing, setEditing] = useState<ApiService | null>(null);
  const [isAdding, setIsAdding] = useState(false);
  const [form, setForm] = useState({ key: "", name: "" });

  const loadServices = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    setError(null);
    try {
      const data = await fetchServices(token);
      setServices(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load services");
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    loadServices();
  }, [loadServices]);

  const openAdd = () => {
    setIsAdding(true);
    setEditing(null);
    setForm({ key: "", name: "" });
  };

  const openEdit = (row: ApiService) => {
    setEditing(row);
    setIsAdding(false);
    setForm({ key: row.key, name: row.name });
  };

  const save = async () => {
    if (!token) return;
    try {
      if (editing) {
        await updateService(token, editing.id, { key: form.key, name: form.name });
      } else if (isAdding && form.key && form.name) {
        await createService(token, { key: form.key, name: form.name });
      }
      setForm({ key: "", name: "" });
      setEditing(null);
      setIsAdding(false);
      await loadServices();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to save service");
    }
  };

  const remove = async (id: number) => {
    if (!token) return;
    try {
      await deleteService(token, id);
      if (editing?.id === id) setEditing(null);
      await loadServices();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to delete service");
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col gap-6 w-full">
        <PageHeaderSkeleton />
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <TableSkeleton rows={5} columns={3} compact />
          </div>
          <CardFormSkeleton />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col gap-6 w-full">
        <h2 className="text-xl font-semibold text-foreground">Services</h2>
        <p className="text-destructive">{error}</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6 w-full">
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-semibold text-foreground">Services</h2>
        <Button onClick={openAdd}>Add service</Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <Table<ApiService>
            keyExtractor={(row) => String(row.id)}
            columns={[
              { key: "key", label: "Key" },
              { key: "name", label: "Name" },
              {
                key: "id",
                label: "",
                render: (row) => (
                  <div className="flex gap-2">
                    <Button size="sm" variant="ghost" onClick={() => openEdit(row)}>
                      Edit
                    </Button>
                    <Button
                      size="sm"
                      variant="danger"
                      onClick={() => remove(row.id)}
                    >
                      Delete
                    </Button>
                  </div>
                ),
              },
            ]}
            data={services}
          />
        </div>
        <Card className="h-fit">
          <h3 className="text-sm font-medium text-muted mb-4">
            {editing ? "Edit service" : isAdding ? "New service" : "Select a service to edit or add new"}
          </h3>
          <div className="flex flex-col gap-4">
            <Input
              label="Key"
              placeholder="e.g. credit, saving"
              value={form.key}
              onChange={(e) => setForm((f) => ({ ...f, key: e.target.value }))}
            />
            <Input
              label="Name"
              placeholder="Display name"
              value={form.name}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
            />
            {(editing || isAdding) && (
              <Button onClick={save}>Save</Button>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}
