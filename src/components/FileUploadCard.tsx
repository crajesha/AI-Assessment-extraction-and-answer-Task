"use client";

import { useRef, useState } from "react";
import { FileText, Upload, X } from "lucide-react";

function formatBytes(bytes: number) {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))}KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)}MB`;
}

export function FileUploadCard({
  label,
  accentLabel,
  maxSizeMb,
  file,
  onChange,
  error,
}: {
  label: string;
  accentLabel: string;
  maxSizeMb: number;
  file: File | null;
  onChange: (file: File | null) => void;
  error?: string | null;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragOver, setDragOver] = useState(false);

  const handleFiles = (files: FileList | null) => {
    const f = files?.[0];
    if (f) onChange(f);
  };

  if (file) {
    const isPdf = file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf");
    return (
      <div className="flex items-center gap-3 rounded-2xl border border-veda-card-border bg-veda-card p-4 shadow-sm">
        <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${isPdf ? "bg-red-50 text-red-500" : "bg-blue-50 text-blue-500"}`}>
          <FileText className="h-5 w-5" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold text-foreground">{file.name}</p>
          <p className="text-xs text-veda-muted">{formatBytes(file.size)} &bull; {isPdf ? "PDF" : "Image"}</p>
        </div>
        <button
          type="button"
          aria-label={`Remove ${file.name}`}
          onClick={() => onChange(null)}
          className="focus-ring flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-veda-charcoal text-white transition hover:opacity-80"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>
    );
  }

  return (
    <div>
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragOver(false);
          handleFiles(e.dataTransfer.files);
        }}
        className={`focus-ring flex w-full flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed bg-veda-card px-6 py-10 text-center transition ${
          dragOver ? "border-veda-orange bg-veda-orange-soft/40" : "border-[#d8d8d6] hover:border-veda-orange/60"
        }`}
      >
        <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#f2f2f1] text-foreground">
          <Upload className="h-4 w-4" />
        </span>
        <span className="text-[15px] font-semibold text-foreground">
          {label} <span className="text-veda-orange">{accentLabel}</span>
        </span>
        <span className="text-xs text-veda-muted">Max {maxSizeMb}MB</span>
      </button>
      <input
        ref={inputRef}
        type="file"
        accept=".pdf,.png,.jpg,.jpeg,application/pdf,image/png,image/jpeg"
        className="hidden"
        onChange={(e) => handleFiles(e.target.files)}
      />
      {error && <p className="mt-2 text-xs font-medium text-veda-red">{error}</p>}
    </div>
  );
}
