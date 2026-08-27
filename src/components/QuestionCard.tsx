"use client";

import clsx from "clsx";
import { ChevronDown } from "lucide-react";
import { QuestionRecord } from "@/lib/types";
import { QuestionViewData } from "@/lib/selectors";
import { ScoreBadge } from "./ScoreBadge";
import { AIFeedback } from "./AIFeedback";

export function QuestionCard({
  question,
  index,
  data,
  selected,
  expanded,
  onSelect,
  onToggleExpand,
}: {
  question: QuestionRecord;
  index: number;
  data: QuestionViewData;
  selected: boolean;
  expanded: boolean;
  onSelect: () => void;
  onToggleExpand: () => void;
}) {
  const unanswered = !data.mapping?.answerId;

  return (
    <div
      className={clsx("rounded-2xl border bg-veda-card p-4 shadow-sm transition", selected ? "border-veda-orange" : "border-veda-card-border")}
    >
      <div role="button" tabIndex={0} onClick={onSelect} className="focus-ring flex w-full cursor-pointer items-start gap-3 text-left">
        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-veda-charcoal text-xs font-bold text-white">
          {index + 1}
        </span>
        <span className="min-w-0 flex-1 pt-0.5 text-[14px] leading-snug text-foreground">
          <span className="mr-1 font-semibold text-veda-muted">{question.number}.</span>
          {question.text}
        </span>
        <span className="flex shrink-0 items-center gap-2">
          <ScoreBadge score={data.grading?.score ?? null} maxMarks={question.marks ?? data.grading?.maxMarks ?? 2} unanswered={unanswered} />
          <button
            type="button"
            aria-label={expanded ? "Collapse" : "Expand"}
            onClick={(e) => {
              e.stopPropagation();
              onToggleExpand();
            }}
            className="focus-ring flex h-6 w-6 items-center justify-center rounded-full text-veda-muted hover:bg-[#f2f2f1]"
          >
            <ChevronDown className={clsx("h-4 w-4 transition-transform", expanded && "rotate-180")} />
          </button>
        </span>
      </div>

      {expanded && <AIFeedback grading={data.grading} mapping={data.mapping} unanswered={unanswered} />}
    </div>
  );
}
