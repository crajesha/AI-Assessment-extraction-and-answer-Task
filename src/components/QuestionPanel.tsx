"use client";

import { useState } from "react";
import { FileQuestion } from "lucide-react";
import { useAppStore } from "@/lib/store";
import { getQuestionViewData } from "@/lib/selectors";
import { QuestionCard } from "./QuestionCard";
import { EmptyState } from "./EmptyState";

export function QuestionPanel() {
  const result = useAppStore((s) => s.result);
  const selectedQuestionId = useAppStore((s) => s.selectedQuestionId);
  const selectedUnmatchedId = useAppStore((s) => s.selectedUnmatchedId);
  const selectQuestion = useAppStore((s) => s.selectQuestion);
  const selectUnmatched = useAppStore((s) => s.selectUnmatched);
  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set());
  const [allExpanded, setAllExpanded] = useState(false);

  if (!result) return null;

  const toggleExpand = (id: string) => {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const handleExpandAll = () => {
    if (allExpanded) {
      setExpandedIds(new Set());
    } else {
      setExpandedIds(new Set(result.questions.map((q) => q.id)));
    }
    setAllExpanded(!allExpanded);
  };

  return (
    <div className="flex h-full flex-col overflow-hidden">
      <div className="flex items-center justify-between border-b border-veda-card-border px-4 py-4 lg:px-5">
        <h2 className="text-[15px] font-bold text-foreground">Extracted Questions (from question paper)</h2>
        <button
          onClick={handleExpandAll}
          className="focus-ring hidden shrink-0 rounded-full border border-veda-card-border px-3.5 py-1.5 text-xs font-semibold text-foreground hover:bg-[#f7f7f6] lg:inline-flex"
        >
          {allExpanded ? "Collapse All" : "Expand All"}
        </button>
      </div>

      {result.questions.length === 0 ? (
        <EmptyState icon={FileQuestion} title="No questions detected" description="Try uploading a clearer scan of the question paper." />
      ) : (
        <div className="flex-1 space-y-3 overflow-y-auto px-4 py-4 lg:px-5">
          {result.questions.map((q, i) => (
            <QuestionCard
              key={q.id}
              question={q}
              index={i}
              data={getQuestionViewData(result, q.id)}
              selected={selectedQuestionId === q.id}
              expanded={expandedIds.has(q.id) || selectedQuestionId === q.id}
              onSelect={() => selectQuestion(q.id)}
              onToggleExpand={() => toggleExpand(q.id)}
            />
          ))}

          {result.unmatchedAnswers.length > 0 && (
            <div className="pt-2">
              <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-veda-muted">Unmatched Content</p>
              <div className="space-y-2">
                {result.unmatchedAnswers.map((u) => (
                  <button
                    key={u.id}
                    onClick={() => selectUnmatched(u.id)}
                    className={`focus-ring w-full rounded-xl border px-4 py-3 text-left text-sm transition ${
                      selectedUnmatchedId === u.id ? "border-veda-orange bg-veda-orange-soft/30" : "border-dashed border-veda-card-border bg-veda-card hover:bg-[#f7f7f6]"
                    }`}
                  >
                    <p className="font-semibold text-foreground">Unmatched Answer</p>
                    <p className="text-xs text-veda-muted">Page {u.page} &bull; {u.reason}</p>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
