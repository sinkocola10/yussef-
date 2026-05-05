"use client";

import React, { useState, useMemo, useEffect } from "react";
import Table from "@/components/ui/Table";
import Input from "@/components/ui/Input";
import { useAuth } from "@/contexts/AuthContext";
import { fetchSavingPlans, type ApiSavingPlan } from "@/lib/api";

export default function SavingPlansPage() {
  const { token } = useAuth();
  const [plans, setPlans] = useState<ApiSavingPlan[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [userFilter, setUserFilter] = useState("");

  useEffect(() => {
    if (!token) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    fetchSavingPlans(token)
      .then(setPlans)
      .catch((err) => setError(err instanceof Error ? err.message : "Failed to load saving plans"))
      .finally(() => setLoading(false));
  }, [token]);

  const filtered = useMemo(() => {
    if (!userFilter.trim()) return plans;
    const s = userFilter.toLowerCase();
    return plans.filter((p) => {
      const name = (p.userName ?? "").toLowerCase();
      const auth = (p.userAuthenticator ?? "").toLowerCase();
      return name.includes(s) || auth.includes(s);
    });
  }, [plans, userFilter]);

  if (loading) {
    return (
      <div className="flex flex-col gap-6 w-full">
        <h2 className="text-xl font-semibold text-foreground">Saving plans</h2>
        <p className="text-muted">Loading...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col gap-6 w-full">
        <h2 className="text-xl font-semibold text-foreground">Saving plans</h2>
        <p className="text-[#EF4444]">{error}</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6 w-full">
      <div className="flex flex-col sm:flex-row justify-between gap-4">
        <h2 className="text-xl font-semibold text-foreground">Saving plans</h2>
        <div className="w-full sm:w-64">
          <Input
            placeholder="Filter by user or authenticator..."
            value={userFilter}
            onChange={(e) => setUserFilter(e.target.value)}
          />
        </div>
      </div>
      <Table<ApiSavingPlan>
        keyExtractor={(row) => String(row.id)}
        columns={[
          {
            key: "userName",
            label: "User",
            render: (row) => row.userName ?? `User #${row.userId}`,
          },
          {
            key: "userAuthenticator",
            label: "Authenticator",
            render: (row) => row.userAuthenticator ?? row.userId,
          },
          { key: "name", label: "Plan name" },
          {
            key: "currentAmount",
            label: "Current (TND)",
            render: (row) => Number(row.currentAmount).toLocaleString(),
          },
          {
            key: "targetAmount",
            label: "Target (TND)",
            render: (row) => Number(row.targetAmount).toLocaleString(),
          },
          {
            key: "monthlySaving",
            label: "Monthly (TND)",
            render: (row) => Number(row.monthlySaving).toLocaleString(),
          },
        ]}
        data={filtered}
      />
    </div>
  );
}
