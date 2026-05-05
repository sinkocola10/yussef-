"use client";

import React from "react";
import { clsx } from "clsx";

interface SkeletonProps {
  className?: string;
}

export function Skeleton({ className }: SkeletonProps) {
  return (
    <div
      className={clsx("animate-pulse rounded-lg bg-border-card", className)}
      aria-hidden
    />
  );
}

interface TableSkeletonProps {
  rows?: number;
  columns?: number;
  showHeader?: boolean;
  showSearch?: boolean;
  showAddButton?: boolean;
  compact?: boolean;
}

export function TableSkeleton({
  rows = 5,
  columns = 5,
  showHeader = true,
  showSearch = false,
  showAddButton = true,
  compact = false,
}: TableSkeletonProps) {
  const tableEl = (
    <div className="overflow-x-auto rounded-xl border border-border-card">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border-card bg-card">
              {Array.from({ length: columns }).map((_, i) => (
                <th key={i} className="text-left py-3 px-4">
                  <Skeleton className="h-4 w-20" />
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {Array.from({ length: rows }).map((_, rowIdx) => (
              <tr key={rowIdx} className="border-b border-border-card last:border-b-0">
                {Array.from({ length: columns }).map((_, colIdx) => (
                  <td key={colIdx} className="py-3 px-4">
                    <Skeleton className="h-4 w-full max-w-[120px]" />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
    </div>
  );

  if (compact) return tableEl;

  return (
    <div className="flex flex-col gap-6 w-full">
      {showHeader && (
        <div className="flex flex-col sm:flex-row justify-between gap-4">
          <Skeleton className="h-7 w-32" />
          <div className="flex items-center gap-3">
            {showAddButton && <Skeleton className="h-10 w-28" />}
            {showSearch && <Skeleton className="h-10 w-64" />}
          </div>
        </div>
      )}
      {tableEl}
    </div>
  );
}

export function CardFormSkeleton() {
  return (
    <div className="flex flex-col gap-4 p-6 rounded-xl border border-border-card bg-card">
      <Skeleton className="h-4 w-40 mb-2" />
      <Skeleton className="h-10 w-full" />
      <Skeleton className="h-10 w-full" />
      <Skeleton className="h-10 w-full" />
    </div>
  );
}

export function PageHeaderSkeleton({ showButton = true }: { showButton?: boolean }) {
  return (
    <div className="flex justify-between items-center">
      <Skeleton className="h-7 w-32" />
      {showButton && <Skeleton className="h-10 w-28" />}
    </div>
  );
}

export function DashboardSkeleton() {
  return (
    <div className="flex flex-col gap-6 w-full">
      <section className="flex flex-col md:flex-row gap-6 flex-wrap">
        {[1, 2, 3, 4, 5, 6].map((i) => (
          <div key={i} className="flex-1 min-w-[160px] max-w-[240px]">
            <div className="bg-card border border-border-card rounded-2xl p-6 flex flex-col gap-2">
              <div className="flex items-center justify-between">
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-10 w-10 rounded-xl" />
              </div>
              <Skeleton className="h-8 w-16" />
            </div>
          </div>
        ))}
      </section>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-card border border-border-card rounded-2xl p-6">
          <Skeleton className="h-5 w-40 mb-4" />
          <div className="flex flex-col gap-3">
            {[1, 2, 3, 4].map((i) => (
              <Skeleton key={i} className="h-6 w-full" />
            ))}
          </div>
        </div>
        <div className="bg-card border border-border-card rounded-2xl p-6">
          <Skeleton className="h-5 w-40 mb-4" />
          <div className="flex flex-col gap-3">
            {[1, 2, 3, 4, 5].map((i) => (
              <Skeleton key={i} className="h-6 w-full" />
            ))}
          </div>
        </div>
      </div>
      <div className="bg-card border border-border-card rounded-2xl p-6">
        <Skeleton className="h-5 w-36 mb-4" />
        <TableSkeleton rows={5} columns={4} showHeader compact />
      </div>
    </div>
  );
}
