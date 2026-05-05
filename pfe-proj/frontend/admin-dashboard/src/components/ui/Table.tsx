"use client";

import React from "react";
import { clsx } from "clsx";

interface TableProps<T> {
  columns: { key: keyof T | string; label: string; render?: (row: T) => React.ReactNode }[];
  data: T[];
  keyExtractor: (row: T) => string;
  onRowClick?: (row: T) => void;
  className?: string;
  emptyMessage?: string;
}

export default function Table<T extends object>({
  columns,
  data,
  keyExtractor,
  onRowClick,
  className,
  emptyMessage = "No data",
}: TableProps<T>) {
  return (
    <div className={clsx("overflow-x-auto rounded-xl border border-border-card", className)}>
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-border-card bg-card">
            {columns.map((col) => (
              <th
                key={String(col.key)}
                className="text-left py-3 px-4 font-medium text-muted"
              >
                {col.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.map((row) => (
            <tr
              key={keyExtractor(row)}
              onClick={() => onRowClick?.(row)}
              className={clsx(
                "border-b border-border-card last:border-b-0 transition-colors",
                onRowClick && "cursor-pointer hover:bg-card"
              )}
            >
              {columns.map((col) => (
                <td key={String(col.key)} className="py-3 px-4 text-foreground">
                  {col.render
                    ? col.render(row)
                    : String((row as Record<string, unknown>)[String(col.key)] ?? "")}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      {data.length === 0 ? (
        <div className="py-12 text-center text-muted text-sm">{emptyMessage}</div>
      ) : null}
    </div>
  );
}
