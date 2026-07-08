"use client";

import { useEffect, useRef } from "react";
import { X } from "lucide-react";

interface JobDescriptionInputProps {
  value: string;
  onChange: (value: string) => void;
}

const MAX_CHARS = 8000;

export function JobDescriptionInput({
  value,
  onChange,
}: JobDescriptionInputProps) {
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 480)}px`;
  }, [value]);

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between">
        <label className="text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">
          Job description
        </label>
        {value.length > 0 && (
          <button
            onClick={() => onChange("")}
            className="inline-flex items-center gap-1 text-xs text-gray-400 hover:text-red-400"
          >
            <X className="h-3.5 w-3.5" /> Clear
          </button>
        )}
      </div>
      <textarea
        ref={textareaRef}
        value={value}
        maxLength={MAX_CHARS}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Paste the full job posting here..."
        className="min-h-[220px] w-full resize-none rounded-xl border border-gray-200 dark:border-white/10 bg-white dark:bg-surface-darkPanel px-4 py-3 text-sm leading-relaxed text-gray-800 dark:text-gray-100 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-brand-400"
      />
      <p className="text-right text-xs text-gray-400">
        {value.length.toLocaleString()} / {MAX_CHARS.toLocaleString()}
      </p>
    </div>
  );
}
