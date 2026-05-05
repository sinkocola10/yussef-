"use client";

import React, { useMemo } from "react";

const LockIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="shrink-0 text-muted">
    <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
    <path d="M7 11V7a5 5 0 0 1 10 0v4" />
  </svg>
);

const DeleteIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="shrink-0">
    <path d="M18 6L6 18M6 6l12 12" />
  </svg>
);

function shuffleArray<T>(array: T[]): T[] {
  const out = [...array];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

interface NumericKeypadPasswordProps {
  value: string;
  onChange: (value: string) => void;
  label?: string;
  placeholder?: string;
  "aria-label"?: string;
  name?: string;
  required?: boolean;
}

export function NumericKeypadPassword({
  value,
  onChange,
  label = "Mot de passe :",
  placeholder = "••••••••",
  "aria-label": ariaLabel = "Password",
  name = "password",
  required,
}: NumericKeypadPasswordProps) {
  const digits = useMemo(() => shuffleArray([0, 1, 2, 3, 4, 5, 6, 7, 8, 9]), []);

  const handleDigit = (d: number) => {
    onChange(value + String(d));
  };

  const handleBackspace = () => {
    onChange(value.slice(0, -1));
  };

  return (
    <div className="flex flex-col gap-3">
      <label className="block text-sm font-medium text-muted">{label}</label>
      <div className="flex gap-2 items-stretch">
        <div className="flex-1 flex items-center gap-3 bg-background border border-border-card rounded-xl pl-4 pr-3 py-3 min-h-[48px] focus-within:border-accent-blue transition-colors">
          <LockIcon />
          <input
            type="password"
            inputMode="numeric"
            pattern="[0-9]*"
            name={name}
            value={value}
            onChange={(e) => {
              const filtered = e.target.value.replace(/\D/g, "");
              onChange(filtered);
            }}
            aria-label={ariaLabel}
            autoComplete="current-password"
            required={required}
            placeholder={placeholder}
            className="flex-1 bg-transparent border-none outline-none text-foreground text-sm tabular-nums min-w-0 placeholder:text-muted"
          />
        </div>
        <button
          type="button"
          onClick={handleBackspace}
          aria-label="Supprimer le dernier chiffre"
          className="shrink-0 w-12 h-12 flex items-center justify-center rounded-xl bg-background border border-border-card text-accent-blue hover:bg-accent-bg transition-colors"
        >
          <DeleteIcon />
        </button>
      </div>
      <div className="grid grid-cols-5 gap-2">
        {digits.map((d) => (
          <button
            key={d}
            type="button"
            onClick={() => handleDigit(d)}
            className="aspect-square flex items-center justify-center rounded-xl bg-background border border-border-card text-[#DC2626] font-semibold text-lg hover:bg-accent-bg transition-colors"
          >
            {d}
          </button>
        ))}
      </div>
    </div>
  );
}
