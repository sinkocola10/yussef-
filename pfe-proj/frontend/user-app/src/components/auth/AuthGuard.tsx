"use client";

import React, { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";

export default function AuthGuard({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isLoading } = useAuth();
  const pathname = usePathname();
  const router = useRouter();

  const isPublicPage = pathname === "/login" || pathname === "/welcome";

  useEffect(() => {
    if (isLoading) return;
    if (isPublicPage) {
      if (isAuthenticated) router.replace("/");
      return;
    }
    if (!isAuthenticated) router.replace("/welcome");
  }, [isAuthenticated, isLoading, pathname, router, isPublicPage]);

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

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <p className="text-muted">Redirecting...</p>
      </div>
    );
  }

  return <>{children}</>;
}
