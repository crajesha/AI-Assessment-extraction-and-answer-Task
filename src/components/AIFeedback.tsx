import { AlertTriangle } from "lucide-react";
import { GradingRecord, MappingRecord } from "@/lib/types";
import { mappingConfidenceLevel } from "@/lib/services/mapping";

export function AIFeedback({
  grading,
  mapping,
  unanswered,
}: {
  grading: GradingRecord | null;
  mapping: MappingRecord | null;
  unanswered: boolean;
}) {
  if (unanswered) {
    return (
      <div className="mt-3 rounded-xl bg-[#f7f7f6] px-4 py-3">
        <p className="text-sm font-semibold text-foreground">AI Feedback</p>
        <p className="mt-1 text-sm text-veda-muted">
          No answer was found for this question on the answer sheet, so no feedback could be generated.
        </p>
      </div>
    );
  }

  const level = mapping ? mappingConfidenceLevel(mapping.confidence) : "low";

  return (
    <div className="mt-3 rounded-xl bg-[#f7f7f6] px-4 py-3">
      <div className="flex items-center justify-between">
        <p className="text-sm font-semibold text-foreground">AI Feedback</p>
        {level !== "high" && (
          <span className="inline-flex items-center gap-1 rounded-full bg-veda-orange-badge-bg px-2 py-0.5 text-[11px] font-medium text-veda-orange-badge-text">
            <AlertTriangle className="h-3 w-3" />
            {level === "review" ? "Needs review" : "Low confidence"}
          </span>
        )}
      </div>
      <p className="mt-1.5 text-sm leading-relaxed text-veda-muted">
        {grading?.feedback ?? "This answer was mapped but has not been graded yet."}
      </p>
    </div>
  );
}
