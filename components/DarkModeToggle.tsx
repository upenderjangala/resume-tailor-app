"use client";

import { Moon, Sun } from "lucide-react";
import { useDarkMode } from "@/hooks/useDarkMode";

export function DarkModeToggle() {
  const [isDark, toggle] = useDarkMode();

  return (
    <button
      onClick={toggle}
      aria-label="Toggle dark mode"
      className="inline-flex items-center justify-center h-10 w-10 rounded-full border border-black/10 dark:border-white/10 bg-white/70 dark:bg-white/5 backdrop-blur hover:border-brand-400 transition-colors"
    >
      {isDark ? (
        <Sun className="h-4.5 w-4.5 text-accent-400" />
      ) : (
        <Moon className="h-4.5 w-4.5 text-gray-600" />
      )}
    </button>
  );
}
