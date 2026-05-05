"use client";

import React, { useState } from "react";
import { Card } from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import { useI18n } from "@/contexts/I18nContext";

export default function SettingsPage() {
  const { t } = useI18n();
  const [activeTab, setActiveTab] = useState<"profile" | "theme">("profile");
  const [name, setName] = useState("Admin");

  return (
    <div className="flex flex-col gap-6 w-full">
      <h2 className="text-xl font-semibold text-foreground">{t("settings.title")}</h2>
      <Card>
        <div className="border-b border-border-card mb-6">
          <div className="flex gap-6">
            <button
              onClick={() => setActiveTab("profile")}
              className={`pb-3 -mb-px text-sm font-medium transition-colors ${
                activeTab === "profile"
                  ? "border-b-2 border-accent-blue text-accent-blue"
                  : "text-muted hover:text-foreground"
              }`}
            >
              {t("settings.profile")}
            </button>
            <button
              onClick={() => setActiveTab("theme")}
              className={`pb-3 -mb-px text-sm font-medium transition-colors ${
                activeTab === "theme"
                  ? "border-b-2 border-accent-blue text-accent-blue"
                  : "text-muted hover:text-foreground"
              }`}
            >
              {t("settings.theme")}
            </button>
          </div>
        </div>
        {activeTab === "profile" && (
          <div className="max-w-md flex flex-col gap-4">
            <Input
              label={t("settings.displayName")}
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
            <Button>{t("settings.saveChanges")}</Button>
          </div>
        )}
        {activeTab === "theme" && (
          <p className="text-muted text-sm">
            {t("settings.themeHint")}
          </p>
        )}
      </Card>
    </div>
  );
}
