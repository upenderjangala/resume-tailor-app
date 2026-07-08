"use client";

import { useCallback, useState } from "react";
import { useDropzone } from "react-dropzone";
import { motion } from "framer-motion";
import { UploadCloud, FileText, CheckCircle2, Loader2 } from "lucide-react";
import { useToast } from "./Toast";

interface ResumeUploaderProps {
  onParsed: (text: string, fileName: string) => void;
}

export function ResumeUploader({ onParsed }: ResumeUploaderProps) {
  const [isUploading, setIsUploading] = useState(false);
  const [uploadedName, setUploadedName] = useState<string | null>(null);
  const { showToast } = useToast();

  const onDrop = useCallback(
    async (acceptedFiles: File[]) => {
      const file = acceptedFiles[0];
      if (!file) return;

      setIsUploading(true);
      try {
        const formData = new FormData();
        formData.append("file", file);

        const res = await fetch("/api/parse-resume", {
          method: "POST",
          body: formData,
        });

        const data = await res.json();

        if (!res.ok) {
          throw new Error(data.error || "Failed to parse resume.");
        }

        onParsed(data.text, data.fileName);
        setUploadedName(data.fileName);
        showToast("Resume parsed successfully.", "success");
      } catch (err) {
        const message =
          err instanceof Error ? err.message : "Something went wrong.";
        showToast(message, "error");
      } finally {
        setIsUploading(false);
      }
    },
    [onParsed, showToast]
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    maxFiles: 1,
    accept: {
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document":
        [".docx"],
      "application/pdf": [".pdf"],
    },
  });

  return (
    <div
      {...getRootProps()}
      className={`group relative flex flex-col items-center justify-center gap-3 rounded-2xl border-2 border-dashed px-6 py-10 text-center cursor-pointer transition-colors
        ${
          isDragActive
            ? "border-brand-400 bg-brand-50/60 dark:bg-brand-400/10"
            : "border-gray-300 dark:border-white/15 hover:border-brand-400"
        }`}
    >
      <input {...getInputProps()} />

      {isUploading ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="flex flex-col items-center gap-2"
        >
          <Loader2 className="h-8 w-8 animate-spin text-brand-500" />
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Reading your resume...
          </p>
        </motion.div>
      ) : uploadedName ? (
        <div className="flex flex-col items-center gap-2">
          <CheckCircle2 className="h-8 w-8 text-brand-500" />
          <p className="text-sm font-medium text-gray-700 dark:text-gray-200">
            {uploadedName}
          </p>
          <p className="text-xs text-gray-400">
            Drop a different file to replace it
          </p>
        </div>
      ) : (
        <div className="flex flex-col items-center gap-2">
          <UploadCloud className="h-8 w-8 text-gray-400 group-hover:text-brand-500 transition-colors" />
          <p className="text-sm font-medium text-gray-700 dark:text-gray-200">
            Drag & drop your resume here
          </p>
          <p className="text-xs text-gray-400 flex items-center gap-1">
            <FileText className="h-3.5 w-3.5" /> .docx or .pdf, or click to
            browse
          </p>
        </div>
      )}
    </div>
  );
}
