"use client";

import React, { useEffect, useState } from "react";
import { Search, Sun, Moon } from "lucide-react";
import { useTheme } from "next-themes";
import { useI18n } from "@/contexts/I18nContext";
import { useAuth } from "@/contexts/AuthContext";
import { useRouter, usePathname } from "next/navigation";

export default function Header() {
  const { theme, setTheme } = useTheme();
  const { t, locale, setLocale } = useI18n();
  const { user } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const displayName = user 
    ? (user.firstName || user.lastName ? `${user.firstName || ''} ${user.lastName || ''}`.trim() : user.authenticator) 
    : t("app.title");

  return (
    <header className="flex flex-col lg:flex-row justify-between lg:items-center mb-6 gap-4">
      <h2 className="text-xl font-medium text-foreground">{displayName}</h2>
      <div className="flex items-center gap-4 w-full lg:w-auto">
        <div className="flex items-center gap-1 bg-card border border-border-card rounded-xl p-1">
          <button
            type="button"
            onClick={() => setLocale("en")}
            className={`px-2.5 py-1.5 rounded-lg text-sm font-medium transition-colors ${
              locale === "en" ? "bg-accent-bg text-accent-blue" : "text-muted hover:text-foreground"
            }`}
          >
            EN
          </button>
          <button
            type="button"
            onClick={() => setLocale("fr")}
            className={`px-2.5 py-1.5 rounded-lg text-sm font-medium transition-colors ${
              locale === "fr" ? "bg-accent-bg text-accent-blue" : "text-muted hover:text-foreground"
            }`}
          >
            FR
          </button>
        </div>
        <button
          onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
          className="bg-card border border-border-card rounded-xl p-2.5 text-muted cursor-pointer hover:text-foreground transition-colors"
        >
          {mounted ? (
            theme === "dark" ? (
              <Sun className="w-5 h-5" />
            ) : (
              <Moon className="w-5 h-5" />
            )
          ) : (
            <Sun className="w-5 h-5" />
          )}
        </button>
      </div>
    </header>
  );
}
