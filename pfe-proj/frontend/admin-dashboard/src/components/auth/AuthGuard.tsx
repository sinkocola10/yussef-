"use client";

import React, { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";
import { canAccess } from "@/lib/rbac";

export default function AuthGuard({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isAdmin, isLoading, user } = useAuth();
  const pathname = usePathname();
  const router = useRouter();

  const isPublicPage = pathname === "/login" || pathname === "/welcome";

  useEffect(() => {
    if (isLoading) return;
    if (isPublicPage) {
      if (isAuthenticated && isAdmin) router.replace("/");
      return;
    }
    if (!isAuthenticated || !isAdmin) {
      router.replace("/welcome");
      return;
    }
    // Route-level access check
    if (user && !canAccess(user.role, pathname)) {
      router.replace("/");
    }
  }, [isAuthenticated, isAdmin, isLoading, pathname, router, user, isPublicPage]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <p className="text-muted">Loading...</p>
      </div>
    );
  }

  if (isPublicPage) {
    return <>{children}</>;
  }

  if (!isAuthenticated || !isAdmin) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <p className="text-muted">Redirecting...</p>
      </div>
    );
  }

  // Route-level access denied
  if (user && !canAccess(user.role, pathname)) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <h2 className="text-xl font-semibold text-foreground mb-2">Access Denied</h2>
          <p className="text-muted text-sm mb-4">
            You do not have permission to access this page.
          </p>
          <button
            onClick={() => router.replace("/")}
            className="text-accent-blue hover:underline text-sm"
          >
            Go to Dashboard
          </button>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
