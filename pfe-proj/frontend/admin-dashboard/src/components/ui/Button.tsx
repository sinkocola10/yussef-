"use client";

import React from "react";
import { clsx } from "clsx";

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "ghost" | "danger";
  size?: "sm" | "md" | "lg";
  children: React.ReactNode;
  className?: string;
}

export default function Button({
  variant = "primary",
  size = "md",
  children,
  className,
  ...props
}: ButtonProps) {
  return (
    <button
      className={clsx(
        "rounded-xl font-medium transition-colors inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed",
        variant === "primary" &&
          "bg-accent-blue text-[#0B0B0E] border-0 hover:bg-accent-blue-hover",
        variant === "secondary" &&
          "bg-transparent border border-border-card text-foreground hover:bg-card",
        variant === "ghost" &&
          "bg-transparent border-0 text-muted hover:text-foreground hover:bg-card",
        variant === "danger" &&
          "bg-danger/10 text-danger border border-danger/30 hover:bg-danger/20",
        size === "sm" && "py-2 px-3 text-xs",
        size === "md" && "py-2.5 px-4 text-sm",
        size === "lg" && "py-3 px-6 text-sm",
        className
      )}
      {...props}
    >
      {children}
    </button>
  );
}
