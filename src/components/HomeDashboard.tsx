"use client";

import { ArrowRight, ClipboardCheck, FileStack, Sparkles } from "lucide-react";
import { useNavStore } from "@/lib/navStore";
import { useAuthStore } from "@/lib/authStore";

export function HomeDashboard() {
  const setSection = useNavStore((s) => s.setSection);
  const profile = useAuthStore((s) => s.profile);

  return (
    <div className="mx-auto w-full max-w-3xl px-5 py-10 lg:py-14">
      <h1 className="text-2xl font-bold text-foreground lg:text-3xl">
        Welcome back{profile?.name ? `, ${profile.name.split(" ")[0]}` : ""} 👋
      </h1>
      <p className="mt-1.5 text-sm text-veda-muted">Here&apos;s a quick overview of your AI Teacher&apos;s Toolkit.</p>

      <button
        onClick={() => setSection("exams")}
        className="mt-6 flex w-full items-center justify-between rounded-2xl border border-veda-card-border bg-veda-card p-5 text-left shadow-sm transition hover:border-veda-orange"
      >
        <div className="flex items-center gap-4">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-veda-orange-soft text-veda-orange">
            <Sparkles className="h-5 w-5" />
          </span>
          <div>
            <p className="text-[15px] font-semibold text-foreground">AI Assessment Extraction &amp; Answer Mapping</p>
            <p className="text-xs text-veda-muted">Upload a question paper and answer sheet to grade in minutes</p>
          </div>
        </div>
        <ArrowRight className="h-4 w-4 shrink-0 text-veda-muted" />
      </button>

      <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-veda-card-border bg-veda-card p-5">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#f2f2f1] text-foreground">
            <ClipboardCheck className="h-4 w-4" />
          </span>
          <p className="mt-3 text-sm font-semibold text-foreground">Quick Start</p>
          <p className="mt-1 text-xs text-veda-muted">Head to Exams to upload your first question paper and answer sheet.</p>
        </div>
        <div className="rounded-2xl border border-veda-card-border bg-veda-card p-5">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#f2f2f1] text-foreground">
            <FileStack className="h-4 w-4" />
          </span>
          <p className="mt-3 text-sm font-semibold text-foreground">How it works</p>
          <p className="mt-1 text-xs text-veda-muted">Extract questions, map handwritten answers, and get AI feedback automatically.</p>
        </div>
      </div>
    </div>
  );
}
