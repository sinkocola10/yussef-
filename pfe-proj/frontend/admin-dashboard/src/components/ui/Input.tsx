"use client";

import React from "react";
import { clsx } from "clsx";

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  className?: string;
}

export default function Input({
  label,
  error,
  className,
  ...props
}: InputProps) {
  return (
    <div className="flex flex-col gap-1.5">
      {label ? (
        <label className="text-sm font-medium text-muted">{label}</label>
      ) : null}
      <input
        className={clsx(
          "w-full bg-background border border-border-card rounded-xl px-4 py-2.5 text-foreground text-sm outline-none focus:border-accent-blue transition-colors",
          error && "border-danger",
          className
        )}
        {...props}
      />
      {error ? <p className="text-xs text-danger">{error}</p> : null}
    </div>
  );
}
