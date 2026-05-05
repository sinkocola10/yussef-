"use client";

import React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Users,
  ArrowLeftRight,
  ArrowRightLeft,
  Calendar,
  CreditCard,
  PiggyBank,
  Wallet,
  Building2,
  Briefcase,
  Settings,
  LogOut,
  ScrollText,
  FileText,
  UserCog,
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useI18n } from "@/contexts/I18nContext";
import { canAccess } from "@/lib/rbac";

function NavSection({
  title,
  links,
  userRole,
}: {
  title: string;
  links: { nameKey: string; href: string; icon: React.ElementType }[];
  userRole: string | undefined;
}) {
  const { t } = useI18n();
  const pathname = usePathname();

  // Filter links by role
  const visibleLinks = links.filter((link) => canAccess(userRole, link.href));

  if (visibleLinks.length === 0) return null;

  return (
    <div className="mb-6">
      {title ? (
        <p className="px-4 mb-2 text-xs font-semibold text-muted uppercase tracking-wider">
          {title}
        </p>
      ) : null}
      <ul className="list-none p-0 m-0 flex flex-col gap-1">
        {visibleLinks.map((link) => {
          const Icon = link.icon;
          const isActive =
            link.href === "/"
              ? pathname === "/"
              : pathname === link.href || pathname.startsWith(link.href + "/");

          return (
            <li key={link.href}>
              <Link
                href={link.href}
                className={`flex items-center gap-3 py-2.5 px-4 rounded-xl text-sm font-medium transition-colors ${
                  isActive
                    ? "text-accent-blue bg-accent-bg"
                    : "text-muted hover:text-foreground hover:bg-card"
                }`}
              >
                <Icon className="w-5 h-5 shrink-0" />
                {t(link.nameKey)}
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export default function Sidebar() {
  const router = useRouter();
  const { logout, user } = useAuth();
  const { t } = useI18n();

  const userRole = user?.role;

  const overviewLinks = [
    { nameKey: "sidebar.dashboard", href: "/", icon: LayoutDashboard },
  ];
  const usersLinks = [
    { nameKey: "sidebar.users", href: "/users", icon: Users },
    { nameKey: "sidebar.cards", href: "/cards", icon: CreditCard },
    { nameKey: "sidebar.deposit", href: "/deposit", icon: Wallet },
    { nameKey: "sidebar.savingPlans", href: "/saving-plans", icon: PiggyBank },
    { nameKey: "sidebar.loans", href: "/loans", icon: FileText },
  ];
  const operationsLinks = [
    { nameKey: "sidebar.transactions", href: "/transactions", icon: ArrowLeftRight },
    { nameKey: "sidebar.transfers", href: "/transfers", icon: ArrowRightLeft },
    { nameKey: "sidebar.appointments", href: "/appointments", icon: Calendar },
  ];
  const configLinks = [
    { nameKey: "sidebar.branches", href: "/branches", icon: Building2 },
    { nameKey: "sidebar.agencies", href: "/agencies", icon: Building2 },
    { nameKey: "sidebar.services", href: "/services", icon: Briefcase },
    { nameKey: "sidebar.workers", href: "/workers", icon: UserCog },
    { nameKey: "sidebar.logs", href: "/logs", icon: ScrollText },
  ];

  const handleLogout = () => {
    logout();
    router.replace("/login");
  };

  return (
    <aside className="glass-sidebar w-full md:w-[260px] bg-background border-b md:border-b-0 md:border-r border-border-card flex flex-col py-6 shrink-0 min-h-0">
      <div className="px-4 mb-6">
        <h1 className="text-lg font-semibold text-foreground capitalize">
          {userRole ? `${userRole.replace(/_/g, " ").toLowerCase()}${user?.masterAgencyName ? ` - ${user.masterAgencyName}` : ''}` : t("app.title")}
        </h1>
      </div>
      <nav className="flex-1 overflow-y-auto px-2">
        <NavSection title={t("sidebar.overview")} links={overviewLinks} userRole={userRole} />
        <NavSection title={t("sidebar.usersAndAccounts")} links={usersLinks} userRole={userRole} />
        <NavSection title={t("sidebar.operations")} links={operationsLinks} userRole={userRole} />
        <NavSection title={t("sidebar.configuration")} links={configLinks} userRole={userRole} />
      </nav>
      <div className="pt-4 border-t border-border-card">
        <div className="px-2 mt-2">
          <button
            type="button"
            onClick={handleLogout}
            className="flex items-center gap-3 py-2.5 px-4 rounded-xl text-sm font-medium text-accent-blue hover:bg-accent-bg w-full transition-colors"
          >
            <LogOut className="w-5 h-5 shrink-0" />
            {t("sidebar.logOut")}
          </button>
        </div>
      </div>
    </aside>
  );
}
