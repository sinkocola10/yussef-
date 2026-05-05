"use client";

import React, { useState, useEffect, useCallback } from "react";
import Table from "@/components/ui/Table";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import { Card } from "@/components/ui/Card";
import { TableSkeleton, CardFormSkeleton, PageHeaderSkeleton } from "@/components/ui/Skeleton";
import { useAuth } from "@/contexts/AuthContext";
import {
  fetchBranches,
  createBranch,
  updateBranch,
  deleteBranch,
  type ApiBranch,
} from "@/lib/api";

export default function BranchesPage() {
  const { token } = useAuth();
  const [branches, setBranches] = useState<ApiBranch[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [editing, setEditing] = useState<ApiBranch | null>(null);
  const [isAdding, setIsAdding] = useState(false);
  const [form, setForm] = useState({ code: "", name: "", address: "" });

  const loadBranches = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    setError(null);
    try {
      const data = await fetchBranches(token);
      setBranches(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load branches");
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    loadBranches();
  }, [loadBranches]);

  const openAdd = () => {
    setIsAdding(true);
    setEditing(null);
    setForm({ code: "", name: "", address: "" });
  };

  const openEdit = (row: ApiBranch) => {
    setEditing(row);
    setIsAdding(false);
    setForm({ code: row.code, name: row.name, address: row.address || "" });
  };

  const save = async () => {
    if (!token) return;
    try {
      if (editing) {
        await updateBranch(token, editing.id, {
          code: form.code,
          name: form.name,
          address: form.address,
        });
      } else if (isAdding && form.code && form.name) {
        await createBranch(token, {
          code: form.code,
          name: form.name,
          address: form.address,
        });
      }
      setForm({ code: "", name: "", address: "" });
      setEditing(null);
      setIsAdding(false);
      await loadBranches();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to save branch");
    }
  };

  const remove = async (id: number) => {
    if (!token) return;
    try {
      await deleteBranch(token, id);
      if (editing?.id === id) setEditing(null);
      await loadBranches();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to delete branch");
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col gap-6 w-full">
        <PageHeaderSkeleton />
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <TableSkeleton rows={5} columns={4} compact />
          </div>
          <CardFormSkeleton />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col gap-6 w-full">
        <h2 className="text-xl font-semibold text-foreground">Branches</h2>
        <p className="text-destructive">{error}</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6 w-full">
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-semibold text-foreground">Branches</h2>
        <Button onClick={openAdd}>Add branch</Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <Table<ApiBranch>
            keyExtractor={(row) => String(row.id)}
            columns={[
              { key: "code", label: "Code" },
              { key: "name", label: "Name" },
              { key: "address", label: "Address" },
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
            data={branches}
          />
        </div>
        <Card className="h-fit">
          <h3 className="text-sm font-medium text-muted mb-4">
            {editing ? "Edit branch" : isAdding ? "New branch" : "Select a branch to edit or add new"}
          </h3>
          <div className="flex flex-col gap-4">
            <Input
              label="Code"
              placeholder="e.g. tunis_central"
              value={form.code}
              onChange={(e) => setForm((f) => ({ ...f, code: e.target.value }))}
            />
            <Input
              label="Name"
              placeholder="Branch name"
              value={form.name}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
            />
            <Input
              label="Address"
              placeholder="Full address"
              value={form.address}
              onChange={(e) => setForm((f) => ({ ...f, address: e.target.value }))}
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
