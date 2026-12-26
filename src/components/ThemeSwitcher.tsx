"use client";

import React from "react";
import { Flame, Moon, Sun } from "lucide-react";
import { useTheme, type AppTheme } from "./ThemeProvider";

const OPTIONS: { id: AppTheme; label: string; title: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: "light", label: "Light", title: "Light paper theme", icon: Sun },
  { id: "dark", label: "Dark", title: "Dark slate theme", icon: Moon },
  { id: "night", label: "Red", title: "Late-night dark red study theme (low blue light)", icon: Flame },
];

export function ThemeSwitcher({ compact = false }: { compact?: boolean }) {
  const { theme, setTheme } = useTheme();

  if (compact) {
    return (
      <div
        role="group"
        aria-label="Color theme"
        className="inline-flex items-center p-0.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-muted)]"
      >
        {OPTIONS.map((opt) => {
          const Icon = opt.icon;
          const active = theme === opt.id;
          return (
            <button
              key={opt.id}
              type="button"
              onClick={() => setTheme(opt.id)}
              title={opt.title}
              aria-label={opt.title}
              aria-pressed={active}
              className={`p-1.5 rounded-md transition-colors ${
                active
                  ? "bg-[var(--bg-surface)] text-[var(--ink-primary)] shadow-[0_1px_2px_rgba(0,0,0,0.12)]"
                  : "text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
            </button>
          );
        })}
      </div>
    );
  }

  return (
    <div
      role="group"
      aria-label="Color theme"
      className="grid grid-cols-3 gap-1 p-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-muted)]"
    >
      {OPTIONS.map((opt) => {
        const Icon = opt.icon;
        const active = theme === opt.id;
        return (
          <button
            key={opt.id}
            type="button"
            onClick={() => setTheme(opt.id)}
            title={opt.title}
            aria-pressed={active}
            className={`flex items-center justify-center gap-1 py-1.5 px-2 rounded-lg text-[11.5px] font-medium transition-colors whitespace-nowrap ${
              active
                ? opt.id === "night"
                  ? "bg-[#3A1116] text-[#F5CACA] border border-[#6E232B]"
                  : "bg-[var(--bg-surface)] text-[var(--ink-primary)] shadow-[0_1px_2px_rgba(0,0,0,0.12)]"
                : "text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
            }`}
          >
            <Icon className="w-3.5 h-3.5 shrink-0" />
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}
