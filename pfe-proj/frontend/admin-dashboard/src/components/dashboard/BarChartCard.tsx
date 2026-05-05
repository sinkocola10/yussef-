"use client";

import React from "react";
import { Card } from "@/components/ui/Card";

export interface BarChartItem {
  label: string;
  value: number;
}

interface BarChartCardProps {
  title: string;
  data: BarChartItem[];
  maxValue?: number;
  className?: string;
}

export function BarChartCard({ title, data, maxValue, className }: BarChartCardProps) {
  const max = maxValue ?? Math.max(1, ...data.map((d) => d.value));
  return (
    <Card className={className}>
      <h3 className="text-base font-medium text-foreground mb-4">{title}</h3>
      <div className="flex flex-col gap-3">
        {data.length === 0 ? (
          <p className="text-sm text-muted">No data</p>
        ) : (
          data.map((item) => (
            <div key={item.label} className="flex flex-col gap-1">
              <div className="flex justify-between text-sm">
                <span className="text-foreground">{item.label}</span>
                <span className="font-medium text-foreground">{item.value}</span>
              </div>
              <div className="h-2 bg-border-card rounded-full overflow-hidden">
                <div
                  className="h-full bg-accent-blue rounded-full transition-all duration-500"
                  style={{ width: `${(item.value / max) * 100}%` }}
                />
              </div>
            </div>
          ))
        )}
      </div>
    </Card>
  );
}
