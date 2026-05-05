"use client";

import React from "react";
import { clsx } from "clsx";

interface CardProps {
  children: React.ReactNode;
  className?: string;
}

export function Card({ children, className }: CardProps) {
  return (
    <div
      className={clsx(
        "bg-card border border-border-card rounded-2xl p-6",
        className
      )}
    >
      {children}
    </div>
  );
}

interface MetricCardProps {
  label: string;
  value: string;
  icon?: React.ElementType;
  className?: string;
}

export function MetricCard({
  label,
  value,
  icon: Icon,
  className,
}: MetricCardProps) {
  return (
    <Card className={clsx("flex flex-col gap-2", className)}>
      <div className="flex items-center justify-between">
        <span className="text-sm text-muted">{label}</span>
        {Icon ? (
          <div className="w-10 h-10 rounded-xl bg-accent-bg flex items-center justify-center text-accent-blue">
            <Icon className="w-5 h-5" />
          </div>
        ) : null}
      </div>
      <p className="text-2xl font-semibold text-foreground">{value}</p>
    </Card>
  );
}
