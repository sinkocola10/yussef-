"use client";

import React from "react";
import { clsx } from "clsx";

type BadgeVariant = "default" | "success" | "danger" | "warning" | "muted";

interface BadgeProps {
  children: React.ReactNode;
  variant?: BadgeVariant;
  className?: string;
}

export default function Badge({
  children,
  variant = "default",
  className,
}: BadgeProps) {
  return (
    <span
      className={clsx(
        "inline-flex items-center py-0.5 px-2.5 rounded-full text-xs font-medium",
        variant === "default" && "bg-accent-bg text-accent-blue",
        variant === "success" && "bg-[rgba(34,197,94,0.1)] text-[#22C55E]",
        variant === "danger" && "bg-[rgba(239,68,68,0.1)] text-[#EF4444]",
        variant === "warning" && "bg-[rgba(234,179,8,0.1)] text-[#EAB308]",
        variant === "muted" && "bg-card text-muted border border-border-card",
        className
      )}
    >
      {children}
    </span>
  );
}
