"use client";

import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Sparkles, Loader2, FileSearch } from "lucide-react";
import { ResumeUploader } from "@/components/ResumeUploader";
import { JobDescriptionInput } from "@/components/JobDescriptionInput";
import { ResultsPreview } from "@/components/ResultsPreview";
import { DarkModeToggle } from "@/components/DarkModeToggle";
import { useToast } from "@/components/Toast";
import type { TailoredResume } from "@/types/resume";

export default function HomePage() {
  const [resumeText, setResumeText] = useState("");
  const [jobDescription, setJobDescription] = useState("");
  const [fileName, setFileName] = useState("tailored-resume");
  const [tailoredResume, setTailoredResume] = useState<TailoredResume | null>(
    null
  );
  const [isLoading, setIsLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const progressInterval = useRef<ReturnType<typeof setInterval> | null>(null);
  const { showToast } = useToast();

  useEffect(() => {
    return () => {
      if (progressInterval.current) clearInterval(progressInterval.current);
    };
  }, []);

  const startProgressAnimation = () => {
    setProgress(6);
    progressInterval.current = setInterval(() => {
      setProgress((p) => (p < 88 ? p + Math.random() * 6 : p));
    }, 350);
  };

  const stopProgressAnimation = () => {
    if (progressInterval.current) clearInterval(progressInterval.current);
    setProgress(100);
    setTimeout(() => setProgress(0), 600);
  };

  const handleTailor = async () => {
    if (!resumeText.trim() || !jobDescription.trim()) {
      showToast("Add both your resume and a job description first.", "error");
      return;
    }

    setIsLoading(true);
    startProgressAnimation();
    try {
      const res = await fetch("/api/tailor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ resumeText, jobDescription }),
      });
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Failed to tailor resume.");
      }

      const result = data as TailoredResume;
      setTailoredResume(result);

      const firstLine = result.contactInfo?.split(/\r?\n/)[0]?.trim();
      if (firstLine) {
        setFileName(
          firstLine
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, "-")
            .replace(/(^-|-$)/g, "") || "tailored-resume"
        );
      }

      showToast("Your tailored resume is ready.", "success");
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Something went wrong.";
      showToast(message, "error");
    } finally {
      setIsLoading(false);
      stopProgressAnimation();
    }
  };

  return (
    <main className="min-h-screen bg-hero-gradient">
      <div className="mx-auto max-w-5xl px-6 py-10">
        <header className="flex items-center justify-between mb-10">
          <div className="flex items-center gap-2">
            <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-brand-400 to-brand-600 flex items-center justify-center">
              <Sparkles className="h-4.5 w-4.5 text-white" />
            </div>
            <span className="font-bold text-lg tracking-tight">
              Resume Tailor
            </span>
          </div>
          <DarkModeToggle />
        </header>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="mb-10"
        >
          <p className="text-xs font-mono uppercase tracking-[0.2em] text-brand-600 dark:text-brand-400 mb-3">
            AI Resume Matching
          </p>
          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight leading-tight mb-3">
            Tailor your resume to
            <br className="hidden sm:block" /> every job, automatically.
          </h1>
          <p className="text-gray-500 dark:text-gray-400 max-w-xl">
            Upload your resume, paste the job description, and get an
            ATS-optimized rewrite — truthful to your real experience, matched
            to the role's language.
          </p>
        </motion.div>

        <div className="grid gap-6 lg:grid-cols-2 mb-6">
          <div className="rounded-2xl border border-gray-200 dark:border-white/10 bg-white/70 dark:bg-surface-darkPanel/70 backdrop-blur shadow-card p-6">
            <label className="text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400 mb-3 block">
              Your resume
            </label>
            <ResumeUploader
              onParsed={(text) => setResumeText(text)}
            />
            {resumeText && (
              <textarea
                value={resumeText}
                onChange={(e) => setResumeText(e.target.value)}
                className="mt-4 min-h-[160px] w-full resize-y rounded-xl border border-gray-200 dark:border-white/10 bg-white dark:bg-surface-darkPanel px-4 py-3 text-sm leading-relaxed focus:outline-none focus:ring-2 focus:ring-brand-400"
              />
            )}
          </div>

          <div className="rounded-2xl border border-gray-200 dark:border-white/10 bg-white/70 dark:bg-surface-darkPanel/70 backdrop-blur shadow-card p-6">
            <JobDescriptionInput
              value={jobDescription}
              onChange={setJobDescription}
            />
          </div>
        </div>

        <div className="flex flex-col items-start gap-3 mb-12">
          <button
            onClick={handleTailor}
            disabled={isLoading}
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-brand-500 to-brand-400 px-7 py-3.5 text-sm font-semibold text-white shadow-card hover:brightness-110 transition disabled:opacity-60"
          >
            {isLoading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <FileSearch className="h-4 w-4" />
            )}
            {isLoading ? "Tailoring your resume..." : "Tailor Resume"}
          </button>

          <AnimatePresence>
            {progress > 0 && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="w-full max-w-sm h-1.5 rounded-full bg-gray-200 dark:bg-white/10 overflow-hidden"
              >
                <motion.div
                  className="h-full bg-gradient-to-r from-brand-500 to-accent-400"
                  animate={{ width: `${progress}%` }}
                  transition={{ duration: 0.3 }}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <AnimatePresence mode="wait">
          {tailoredResume && (
            <ResultsPreview
              resume={tailoredResume}
              onChange={setTailoredResume}
              fileName={fileName}
              onFileNameChange={setFileName}
            />
          )}
        </AnimatePresence>

        <footer className="mt-16 pt-6 border-t border-gray-200 dark:border-white/10 text-xs text-gray-400 text-center">
          Runs on your own OpenAI API key. Review every section before you
          submit — you're the one who has to speak to it in an interview.
        </footer>
      </div>
    </main>
  );
}
