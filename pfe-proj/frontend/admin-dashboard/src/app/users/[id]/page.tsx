"use client";

import React, { useCallback, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { Card } from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import { ArrowLeft } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useI18n } from "@/contexts/I18nContext";
import { fetchAdminUser } from "@/lib/api";
import type { ApiUser } from "@/lib/api";

function formatCreatedAt(createdAt: string): string {
  if (!createdAt) return "";
  try {
    const d = new Date(createdAt);
    return d.toLocaleString(undefined, {
      dateStyle: "medium",
      timeStyle: "short",
    });
  } catch {
    return createdAt;
  }
}

export default function UserDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { token } = useAuth();
  const { t } = useI18n();
  const id = typeof params.id === "string" ? parseInt(params.id, 10) : NaN;
  const [user, setUser] = useState<ApiUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadUser = useCallback(async () => {
    if (!token || Number.isNaN(id)) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const data = await fetchAdminUser(token, id);
      setUser(data ?? null);
    } catch (e) {
      setError(e instanceof Error ? e.message : t("common.error"));
    } finally {
      setLoading(false);
    }
  }, [token, id, t]);

  useEffect(() => {
    loadUser();
  }, [loadUser]);

  if (loading) {
    return (
      <div className="flex flex-col gap-6 w-full">
        <p className="text-muted text-sm">{t("users.loading")}</p>
      </div>
    );
  }

  if (error || !user) {
    return (
      <div className="flex flex-col gap-4">
        <p className="text-muted">{!user ? t("users.notFound") : error}</p>
        <Button variant="secondary" onClick={() => router.push("/users")}>
          {t("users.backToUsers")}
        </Button>
      </div>
    );
  }

  const displayName = [user.firstName, user.lastName].filter(Boolean).join(" ") || user.authenticator;

  return (
    <div className="flex flex-col gap-6 w-full">
      <div className="flex items-center gap-4">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => router.push("/users")}
          className="p-2"
        >
          <ArrowLeft className="w-4 h-4" />
        </Button>
        <h2 className="text-xl font-semibold text-foreground">{displayName}</h2>
      </div>

      <Card>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-2xl">
          <div className="flex flex-col gap-2">
            <span className="text-sm text-muted">{t("users.firstName")}</span>
            <span className="text-foreground">{user.firstName || "-"}</span>
          </div>
          <div className="flex flex-col gap-2">
            <span className="text-sm text-muted">{t("users.lastName")}</span>
            <span className="text-foreground">{user.lastName || "-"}</span>
          </div>
          <div className="flex flex-col gap-2">
            <span className="text-sm text-muted">{t("users.authenticator")}</span>
            <span className="text-foreground">{user.authenticator}</span>
          </div>
          <div className="flex flex-col gap-2">
            <span className="text-sm text-muted">{t("users.email")}</span>
            <span className="text-foreground">{user.email || "-"}</span>
          </div>
          <div className="flex flex-col gap-2">
            <span className="text-sm text-muted">{t("users.phone")}</span>
            <span className="text-foreground">{user.phone || "-"}</span>
          </div>
          <div className="flex flex-col gap-2 md:col-span-2">
            <span className="text-sm text-muted">{t("users.address")}</span>
            <span className="text-foreground">{user.address || "-"}</span>
          </div>
          <div className="flex flex-col gap-2">
            <span className="text-sm text-muted">{t("users.role")}</span>
            <span className="text-foreground">{user.role}</span>
          </div>
          <div className="flex flex-col gap-2">
            <span className="text-sm text-muted">{t("users.createdAt")}</span>
            <span className="text-foreground">{formatCreatedAt(user.createdAt)}</span>
          </div>
        </div>
      </Card>
    </div>
  );
}
