"use client";

import { motion } from "framer-motion";
import { ArrowRight, AlertTriangle } from "lucide-react";

interface ScorePair {
  original: number;
  updated: number;
}

interface ATSComparisonCardProps {
  atsScore: ScorePair;
  matchPercentage: ScorePair;
  originalMatchingKeywords: string[];
  originalMissingKeywords: string[];
  updatedMatchingKeywords: string[];
  updatedMissingKeywords: string[];
  truthfulLimitations: string[];
}

function ScoreRing({
  value,
  color,
  size = 92,
}: {
  value: number;
  color: string;
  size?: number;
}) {
  const radius = size / 2 - 9;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (Math.min(value, 100) / 100) * circumference;
  const c = size / 2;

  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      <circle
        cx={c}
        cy={c}
        r={radius}
        fill="none"
        stroke="currentColor"
        className="text-gray-200 dark:text-white/10"
        strokeWidth="8"
      />
      <motion.circle
        cx={c}
        cy={c}
        r={radius}
        fill="none"
        stroke={color}
        strokeWidth="8"
        strokeLinecap="round"
        strokeDasharray={circumference}
        initial={{ strokeDashoffset: circumference }}
        animate={{ strokeDashoffset: offset }}
        transition={{ duration: 1, ease: "easeOut" }}
        transform={`rotate(-90 ${c} ${c})`}
      />
      <text
        x={c}
        y={c + 5}
        textAnchor="middle"
        className="fill-gray-800 dark:fill-gray-100"
        fontSize="18"
        fontWeight="700"
      >
        {value}
      </text>
    </svg>
  );
}

function ScoreCompareRow({
  label,
  pair,
  color,
}: {
  label: string;
  pair: ScorePair;
  color: string;
}) {
  const delta = pair.updated - pair.original;
  return (
    <div className="flex flex-col items-center gap-3">
      <span className="text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">
        {label}
      </span>
      <div className="flex items-center gap-3">
        <div className="flex flex-col items-center gap-1">
          <ScoreRing value={pair.original} color="#9a9fa8" />
          <span className="text-[10px] text-gray-400 uppercase tracking-wide">
            Original
          </span>
        </div>
        <ArrowRight className="h-4 w-4 text-gray-300 shrink-0" />
        <div className="flex flex-col items-center gap-1">
          <ScoreRing value={pair.updated} color={color} />
          <span className="text-[10px] text-gray-400 uppercase tracking-wide">
            Tailored
          </span>
        </div>
      </div>
      {delta !== 0 && (
        <span
          className={`text-xs font-semibold ${
            delta > 0 ? "text-brand-600 dark:text-brand-400" : "text-red-500"
          }`}
        >
          {delta > 0 ? "+" : ""}
          {delta} pts
        </span>
      )}
    </div>
  );
}

function KeywordColumn({
  title,
  items,
  tone,
}: {
  title: string;
  items: string[];
  tone: "match" | "missing";
}) {
  return (
    <div>
      <p
        className={`text-xs font-semibold uppercase tracking-wide mb-2 ${
          tone === "match"
            ? "text-brand-600 dark:text-brand-400"
            : "text-red-500"
        }`}
      >
        {title}
      </p>
      <div className="flex flex-wrap gap-1.5">
        {items.length === 0 && (
          <span className="text-xs text-gray-400">
            {tone === "match" ? "None detected" : "None — great fit"}
          </span>
        )}
        {items.map((s) => (
          <span
            key={s}
            className={`text-xs rounded-full px-2.5 py-1 ${
              tone === "match"
                ? "bg-brand-400/10 text-brand-600 dark:text-brand-400"
                : "bg-red-500/10 text-red-500"
            }`}
          >
            {s}
          </span>
        ))}
      </div>
    </div>
  );
}

export function ATSScoreCard({
  atsScore,
  matchPercentage,
  originalMatchingKeywords,
  originalMissingKeywords,
  updatedMatchingKeywords,
  updatedMissingKeywords,
  truthfulLimitations,
}: ATSComparisonCardProps) {
  const notFullyTruthful100 =
    truthfulLimitations.length > 0 && matchPercentage.updated < 100;

  return (
    <div className="rounded-2xl border border-gray-200 dark:border-white/10 bg-white dark:bg-surface-darkPanel shadow-card p-6">
      <div className="flex flex-wrap items-start justify-around gap-8 mb-6">
        <ScoreCompareRow label="ATS Score" pair={atsScore} color="#4fd1c5" />
        <ScoreCompareRow
          label="JD Match %"
          pair={matchPercentage}
          color="#f5b400"
        />
      </div>

      {notFullyTruthful100 && (
        <div className="flex items-start gap-2 rounded-xl bg-accent-400/10 border border-accent-400/30 px-4 py-3 mb-6">
          <AlertTriangle className="h-4 w-4 text-accent-500 shrink-0 mt-0.5" />
          <p className="text-xs text-gray-600 dark:text-gray-300">
            A truthful 100% match wasn't possible — see "Skills you're
            genuinely missing" below for what's holding the score back.
          </p>
        </div>
      )}

      <div className="grid gap-6 sm:grid-cols-2">
        <div className="flex flex-col gap-4">
          <p className="text-[11px] font-mono uppercase tracking-widest text-gray-400">
            Before tailoring
          </p>
          <KeywordColumn
            title="Matching keywords"
            items={originalMatchingKeywords}
            tone="match"
          />
          <KeywordColumn
            title="Missing keywords"
            items={originalMissingKeywords}
            tone="missing"
          />
        </div>
        <div className="flex flex-col gap-4">
          <p className="text-[11px] font-mono uppercase tracking-widest text-brand-500">
            After tailoring
          </p>
          <KeywordColumn
            title="Matching keywords"
            items={updatedMatchingKeywords}
            tone="match"
          />
          <KeywordColumn
            title="Skills you're genuinely missing"
            items={updatedMissingKeywords}
            tone="missing"
          />
        </div>
      </div>
    </div>
  );
}
