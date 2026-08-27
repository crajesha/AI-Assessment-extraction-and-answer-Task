"use client";

import { useAppStore } from "@/lib/store";
import { Sidebar } from "./Sidebar";
import { Header } from "./Header";
import { QuestionPanel } from "./QuestionPanel";
import { AnswerSheetViewer } from "./AnswerSheetViewer";
import { QuestionAnswerTabs } from "./QuestionAnswerTabs";

export function ResultsView() {
  const activeMobileTab = useAppStore((s) => s.activeMobileTab);
  const reset = useAppStore((s) => s.reset);
  const result = useAppStore((s) => s.result);

  return (
    <div className="flex h-dvh w-full">
      <Sidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <Header title="Exams" showBack onBack={reset} />

        {result?.meta.provider === "demo" && (
          <div className="bg-veda-orange-soft px-4 py-1.5 text-center text-xs font-semibold text-veda-orange-badge-text">
            Demo Mode — showing sample data because no GEMINI_API_KEY is configured. Extraction of your uploaded files was skipped.
          </div>
        )}

        <div className="border-b border-veda-card-border bg-veda-card px-4 py-3 lg:hidden">
          <QuestionAnswerTabs />
        </div>

        <div className="grid min-h-0 flex-1 grid-cols-1 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
          <section className={`min-h-0 overflow-hidden border-veda-card-border bg-[#f7f7f6] lg:block lg:border-r ${activeMobileTab === "questions" ? "block" : "hidden"}`}>
            <QuestionPanel />
          </section>
          <section className={`min-h-0 overflow-hidden lg:block ${activeMobileTab === "answerSheet" ? "block" : "hidden"}`}>
            <AnswerSheetViewer />
          </section>
        </div>
      </div>
    </div>
  );
}
