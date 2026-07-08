"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import {
  Download,
  Loader2,
  Plus,
  Trash2,
  Lightbulb,
  GripVertical,
  ShieldAlert,
} from "lucide-react";
import type {
  TailoredResume,
  ExperienceEntry,
  ProjectEntry,
} from "@/types/resume";
import { ATSScoreCard } from "./ATSScoreCard";
import { useToast } from "./Toast";

interface ResultsPreviewProps {
  resume: TailoredResume;
  onChange: (resume: TailoredResume) => void;
  fileName: string;
  onFileNameChange: (name: string) => void;
}

function EditableList({
  title,
  items,
  onChange,
  placeholder,
}: {
  title: string;
  items: string[];
  onChange: (items: string[]) => void;
  placeholder: string;
}) {
  const update = (i: number, value: string) => {
    const next = [...items];
    next[i] = value;
    onChange(next);
  };
  const remove = (i: number) => onChange(items.filter((_, idx) => idx !== i));
  const add = () => onChange([...items, ""]);

  return (
    <div>
      <div className="flex items-center justify-between mb-2">
        <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-200">
          {title}
        </h3>
        <button
          onClick={add}
          className="inline-flex items-center gap-1 text-xs text-brand-600 dark:text-brand-400 hover:underline"
        >
          <Plus className="h-3.5 w-3.5" /> Add
        </button>
      </div>
      <div className="flex flex-col gap-2">
        {items.map((item, i) => (
          <div key={i} className="flex items-center gap-2">
            <GripVertical className="h-3.5 w-3.5 text-gray-300 shrink-0" />
            <input
              value={item}
              placeholder={placeholder}
              onChange={(e) => update(i, e.target.value)}
              className="flex-1 rounded-lg border border-gray-200 dark:border-white/10 bg-white dark:bg-surface-darkPanel px-3 py-2 text-sm text-gray-800 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-brand-400"
            />
            <button
              onClick={() => remove(i)}
              className="text-gray-300 hover:text-red-400 shrink-0"
              aria-label={`Remove ${title.toLowerCase()} item`}
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        ))}
        {items.length === 0 && (
          <p className="text-xs text-gray-400">Nothing here yet.</p>
        )}
      </div>
    </div>
  );
}

function ExperienceEditor({
  experience,
  onChange,
}: {
  experience: ExperienceEntry[];
  onChange: (exp: ExperienceEntry[]) => void;
}) {
  const updateEntry = (i: number, patch: Partial<ExperienceEntry>) => {
    const next = [...experience];
    next[i] = { ...next[i], ...patch };
    onChange(next);
  };
  const updateBullet = (i: number, bi: number, value: string) => {
    const next = [...experience];
    const bullets = [...next[i].bullets];
    bullets[bi] = value;
    next[i] = { ...next[i], bullets };
    onChange(next);
  };
  const addBullet = (i: number) => {
    const next = [...experience];
    next[i] = { ...next[i], bullets: [...next[i].bullets, ""] };
    onChange(next);
  };
  const removeBullet = (i: number, bi: number) => {
    const next = [...experience];
    next[i] = {
      ...next[i],
      bullets: next[i].bullets.filter((_, idx) => idx !== bi),
    };
    onChange(next);
  };
  const removeEntry = (i: number) =>
    onChange(experience.filter((_, idx) => idx !== i));
  const addEntry = () =>
    onChange([
      ...experience,
      { company: "", role: "", dates: "", bullets: [""] },
    ]);

  return (
    <div>
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-200">
          Experience
        </h3>
        <button
          onClick={addEntry}
          className="inline-flex items-center gap-1 text-xs text-brand-600 dark:text-brand-400 hover:underline"
        >
          <Plus className="h-3.5 w-3.5" /> Add role
        </button>
      </div>

      <div className="flex flex-col gap-4">
        {experience.map((job, i) => (
          <div
            key={i}
            className="rounded-xl border border-gray-200 dark:border-white/10 p-4"
          >
            <div className="grid gap-2 sm:grid-cols-3 mb-3">
              <input
                value={job.role}
                placeholder="Role / title"
                onChange={(e) => updateEntry(i, { role: e.target.value })}
                className="rounded-lg border border-gray-200 dark:border-white/10 bg-white dark:bg-surface-darkPanel px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-400"
              />
              <input
                value={job.company}
                placeholder="Company"
                onChange={(e) => updateEntry(i, { company: e.target.value })}
                className="rounded-lg border border-gray-200 dark:border-white/10 bg-white dark:bg-surface-darkPanel px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-400"
              />
              <input
                value={job.dates}
                placeholder="Dates (e.g. Jan 2023 – Present)"
                onChange={(e) => updateEntry(i, { dates: e.target.value })}
                className="rounded-lg border border-gray-200 dark:border-white/10 bg-white dark:bg-surface-darkPanel px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-400"
              />
            </div>

            <div className="flex flex-col gap-2 mb-2">
              {job.bullets.map((b, bi) => (
                <div key={bi} className="flex items-center gap-2">
                  <span className="text-brand-500 text-sm">→</span>
                  <input
                    value={b}
                    placeholder="Bullet point"
                    onChange={(e) => updateBullet(i, bi, e.target.value)}
                    className="flex-1 rounded-lg border border-gray-200 dark:border-white/10 bg-white dark:bg-surface-darkPanel px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-400"
                  />
                  <button
                    onClick={() => removeBullet(i, bi)}
                    className="text-gray-300 hover:text-red-400"
                    aria-label="Remove bullet"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>

            <div className="flex justify-between">
              <button
                onClick={() => addBullet(i)}
                className="inline-flex items-center gap-1 text-xs text-brand-600 dark:text-brand-400 hover:underline"
              >
                <Plus className="h-3.5 w-3.5" /> Add bullet
              </button>
              <button
                onClick={() => removeEntry(i)}
                className="inline-flex items-center gap-1 text-xs text-red-400 hover:underline"
              >
                <Trash2 className="h-3.5 w-3.5" /> Remove role
              </button>
            </div>
          </div>
        ))}
        {experience.length === 0 && (
          <p className="text-xs text-gray-400">No experience entries yet.</p>
        )}
      </div>
    </div>
  );
}

function ProjectsEditor({
  projects,
  onChange,
}: {
  projects: ProjectEntry[];
  onChange: (projects: ProjectEntry[]) => void;
}) {
  const updateName = (i: number, name: string) => {
    const next = [...projects];
    next[i] = { ...next[i], name };
    onChange(next);
  };
  const updateBullet = (i: number, bi: number, value: string) => {
    const next = [...projects];
    const bullets = [...next[i].bullets];
    bullets[bi] = value;
    next[i] = { ...next[i], bullets };
    onChange(next);
  };
  const addBullet = (i: number) => {
    const next = [...projects];
    next[i] = { ...next[i], bullets: [...next[i].bullets, ""] };
    onChange(next);
  };
  const removeBullet = (i: number, bi: number) => {
    const next = [...projects];
    next[i] = {
      ...next[i],
      bullets: next[i].bullets.filter((_, idx) => idx !== bi),
    };
    onChange(next);
  };
  const removeEntry = (i: number) =>
    onChange(projects.filter((_, idx) => idx !== i));
  const addEntry = () =>
    onChange([...projects, { name: "", bullets: [""] }]);

  return (
    <div>
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-200">
          Projects
        </h3>
        <button
          onClick={addEntry}
          className="inline-flex items-center gap-1 text-xs text-brand-600 dark:text-brand-400 hover:underline"
        >
          <Plus className="h-3.5 w-3.5" /> Add project
        </button>
      </div>

      <div className="flex flex-col gap-4">
        {projects.map((project, i) => (
          <div
            key={i}
            className="rounded-xl border border-gray-200 dark:border-white/10 p-4"
          >
            <input
              value={project.name}
              placeholder="Project name"
              onChange={(e) => updateName(i, e.target.value)}
              className="w-full mb-3 rounded-lg border border-gray-200 dark:border-white/10 bg-white dark:bg-surface-darkPanel px-3 py-2 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-brand-400"
            />
            <div className="flex flex-col gap-2 mb-2">
              {project.bullets.map((b, bi) => (
                <div key={bi} className="flex items-center gap-2">
                  <span className="text-brand-500 text-sm">→</span>
                  <input
                    value={b}
                    placeholder="Bullet point"
                    onChange={(e) => updateBullet(i, bi, e.target.value)}
                    className="flex-1 rounded-lg border border-gray-200 dark:border-white/10 bg-white dark:bg-surface-darkPanel px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-400"
                  />
                  <button
                    onClick={() => removeBullet(i, bi)}
                    className="text-gray-300 hover:text-red-400"
                    aria-label="Remove bullet"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
            <div className="flex justify-between">
              <button
                onClick={() => addBullet(i)}
                className="inline-flex items-center gap-1 text-xs text-brand-600 dark:text-brand-400 hover:underline"
              >
                <Plus className="h-3.5 w-3.5" /> Add bullet
              </button>
              <button
                onClick={() => removeEntry(i)}
                className="inline-flex items-center gap-1 text-xs text-red-400 hover:underline"
              >
                <Trash2 className="h-3.5 w-3.5" /> Remove project
              </button>
            </div>
          </div>
        ))}
        {projects.length === 0 && (
          <p className="text-xs text-gray-400">No projects yet.</p>
        )}
      </div>
    </div>
  );
}

export function ResultsPreview({
  resume,
  onChange,
  fileName,
  onFileNameChange,
}: ResultsPreviewProps) {
  const [isDownloading, setIsDownloading] = useState(false);
  const { showToast } = useToast();

  const patch = (fields: Partial<TailoredResume>) =>
    onChange({ ...resume, ...fields });

  const handleDownload = async () => {
    setIsDownloading(true);
    try {
      const res = await fetch("/api/download", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ resume, candidateName: fileName }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || "Failed to generate the document.");
      }

      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${(fileName || "tailored-resume")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")}.docx`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
      showToast("Resume downloaded.", "success");
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Something went wrong.";
      showToast(message, "error");
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      className="flex flex-col gap-6"
    >
      <ATSScoreCard
        atsScore={{ original: resume.originalAtsScore, updated: resume.updatedAtsScore }}
        matchPercentage={{
          original: resume.originalMatchPercentage,
          updated: resume.updatedMatchPercentage,
        }}
        originalMatchingKeywords={resume.originalMatchingKeywords}
        originalMissingKeywords={resume.originalMissingKeywords}
        updatedMatchingKeywords={resume.updatedMatchingKeywords}
        updatedMissingKeywords={resume.updatedMissingKeywords}
        truthfulLimitations={resume.truthfulLimitations}
      />

      {resume.truthfulLimitations.length > 0 && (
        <div className="rounded-2xl border border-red-400/30 bg-red-400/5 p-5">
          <div className="flex items-center gap-2 mb-2">
            <ShieldAlert className="h-4 w-4 text-red-500" />
            <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-200">
              Genuine gaps — not filled in, on purpose
            </h3>
          </div>
          <ul className="list-disc list-inside space-y-1 text-sm text-gray-600 dark:text-gray-300">
            {resume.truthfulLimitations.map((s, i) => (
              <li key={i}>{s}</li>
            ))}
          </ul>
        </div>
      )}

      {resume.suggestions.length > 0 && (
        <div className="rounded-2xl border border-accent-400/30 bg-accent-400/5 p-5">
          <div className="flex items-center gap-2 mb-2">
            <Lightbulb className="h-4 w-4 text-accent-500" />
            <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-200">
              Suggested improvements
            </h3>
          </div>
          <ul className="list-disc list-inside space-y-1 text-sm text-gray-600 dark:text-gray-300">
            {resume.suggestions.map((s, i) => (
              <li key={i}>{s}</li>
            ))}
          </ul>
        </div>
      )}

      <div className="rounded-2xl border border-gray-200 dark:border-white/10 bg-white dark:bg-surface-darkPanel shadow-card p-6 flex flex-col gap-8">
        <div>
          <label className="text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400 mb-2 block">
            Contact info (copied exactly from your uploaded resume — edit only if something's wrong)
          </label>
          <textarea
            value={resume.contactInfo}
            onChange={(e) => patch({ contactInfo: e.target.value })}
            className="min-h-[90px] w-full resize-y rounded-lg border border-gray-200 dark:border-white/10 bg-white dark:bg-surface-darkPanel px-3 py-2 text-sm leading-relaxed focus:outline-none focus:ring-2 focus:ring-brand-400"
          />
        </div>

        <div>
          <label className="text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400 mb-2 block">
            Downloaded file name
          </label>
          <input
            value={fileName}
            onChange={(e) => onFileNameChange(e.target.value)}
            placeholder="e.g. jane-doe-resume"
            className="w-full sm:w-80 rounded-lg border border-gray-200 dark:border-white/10 bg-white dark:bg-surface-darkPanel px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-400"
          />
        </div>

        <div>
          <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-200 mb-2">
            Professional summary
          </h3>
          <textarea
            value={resume.summary}
            onChange={(e) => patch({ summary: e.target.value })}
            className="min-h-[100px] w-full resize-y rounded-lg border border-gray-200 dark:border-white/10 bg-white dark:bg-surface-darkPanel px-3 py-2 text-sm leading-relaxed focus:outline-none focus:ring-2 focus:ring-brand-400"
          />
        </div>

        <EditableList
          title="Skills"
          items={resume.skills}
          onChange={(skills) => patch({ skills })}
          placeholder="e.g. Python"
        />

        <ExperienceEditor
          experience={resume.experience}
          onChange={(experience) => patch({ experience })}
        />

        <ProjectsEditor
          projects={resume.projects}
          onChange={(projects) => patch({ projects })}
        />

        <EditableList
          title="Education"
          items={resume.education}
          onChange={(education) => patch({ education })}
          placeholder="Degree, institution, year"
        />

        <EditableList
          title="Certifications"
          items={resume.certifications}
          onChange={(certifications) => patch({ certifications })}
          placeholder="Certification name, issuer, year"
        />
      </div>

      <button
        onClick={handleDownload}
        disabled={isDownloading}
        className="self-start inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-brand-500 to-brand-400 px-6 py-3 text-sm font-semibold text-white shadow-card hover:brightness-110 transition disabled:opacity-60"
      >
        {isDownloading ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <Download className="h-4 w-4" />
        )}
        Download DOCX
      </button>
    </motion.div>
  );
}
