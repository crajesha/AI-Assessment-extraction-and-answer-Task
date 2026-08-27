"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, FileWarning, Minus, Plus } from "lucide-react";
import { useAppStore } from "@/lib/store";
import { getQuestionViewData } from "@/lib/selectors";
import { HighlightOverlay } from "./HighlightOverlay";
import { EmptyState } from "./EmptyState";

export function AnswerSheetViewer() {
  const result = useAppStore((s) => s.result);
  const selectedQuestionId = useAppStore((s) => s.selectedQuestionId);
  const selectedUnmatchedId = useAppStore((s) => s.selectedUnmatchedId);
  const regionIndex = useAppStore((s) => s.regionIndex);
  const setRegionIndex = useAppStore((s) => s.setRegionIndex);

  const [page, setPage] = useState(1);
  const [zoom, setZoom] = useState(100);
  const containerRef = useRef<HTMLDivElement>(null);
  const wrapperRef = useRef<HTMLDivElement>(null);

  const question = useMemo(
    () => result?.questions.find((q) => q.id === selectedQuestionId) ?? null,
    [result, selectedQuestionId]
  );
  const viewData = result && selectedQuestionId ? getQuestionViewData(result, selectedQuestionId) : null;
  const unmatched = result?.unmatchedAnswers.find((u) => u.id === selectedUnmatchedId) ?? null;

  const activeRegions = viewData?.answer?.regions ?? unmatched?.regions ?? [];
  const activeRegion = activeRegions[regionIndex] ?? activeRegions[0] ?? null;
  const isUnanswered = !!question && !!viewData && !viewData.mapping?.answerId;

  // Jump to the correct page whenever the selection changes. This follows React's
  // "adjust state during render" pattern (see react.dev) instead of an effect, so we
  // avoid a cascading-render setState-in-effect and the page updates in the SAME render.
  const selectionKey = `${selectedQuestionId ?? ""}|${selectedUnmatchedId ?? ""}|${regionIndex}`;
  const [prevSelectionKey, setPrevSelectionKey] = useState(selectionKey);
  if (selectionKey !== prevSelectionKey) {
    setPrevSelectionKey(selectionKey);
    if (activeRegion) setPage(activeRegion.page);
  }

  useEffect(() => {
    if (activeRegion && wrapperRef.current && containerRef.current) {
      const wrapper = wrapperRef.current;
      const container = containerRef.current;
      const targetTop = activeRegion.y * wrapper.offsetHeight - container.clientHeight / 3;
      container.scrollTo({ top: Math.max(0, targetTop), behavior: "smooth" });
    }
  }, [activeRegion, page, zoom]);

  if (!result) return null;

  const pageMeta = result.answerSheetPages.find((p) => p.page === page) ?? result.answerSheetPages[0];
  const totalPages = result.answerSheetPages.length;
  const label = question ? `Q${question.number}` : unmatched ? "Unmatched" : undefined;

  return (
    <div className="flex h-full flex-col overflow-hidden bg-veda-charcoal">
      <div className="flex items-center justify-between px-4 py-3 lg:px-5">
        <div className="flex items-center gap-1.5 rounded-full bg-veda-charcoal-soft px-1 py-1">
          <button
            aria-label="Zoom out"
            onClick={() => setZoom((z) => Math.max(50, z - 25))}
            className="focus-ring flex h-7 w-7 items-center justify-center rounded-full text-white/80 hover:bg-white/10"
          >
            <Minus className="h-3.5 w-3.5" />
          </button>
          <span className="w-12 text-center text-xs font-medium text-white">{zoom}%</span>
          <button
            aria-label="Zoom in"
            onClick={() => setZoom((z) => Math.min(200, z + 25))}
            className="focus-ring flex h-7 w-7 items-center justify-center rounded-full text-white/80 hover:bg-white/10"
          >
            <Plus className="h-3.5 w-3.5" />
          </button>
        </div>

        {totalPages > 0 && (
          <div className="flex items-center gap-1 rounded-full bg-veda-charcoal-soft px-1 py-1">
            <button
              aria-label="Previous page"
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page <= 1}
              className="focus-ring flex h-7 w-7 items-center justify-center rounded-full text-white/80 hover:bg-white/10 disabled:opacity-30"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
            </button>
            <span className="px-1 text-xs font-medium text-white">
              Page {page} of {totalPages}
            </span>
            <button
              aria-label="Next page"
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={page >= totalPages}
              className="focus-ring flex h-7 w-7 items-center justify-center rounded-full text-white/80 hover:bg-white/10 disabled:opacity-30"
            >
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
        )}
      </div>

      {isUnanswered && (
        <div className="mx-4 mb-2 flex items-center gap-2 rounded-lg bg-veda-red-bg px-3 py-2 text-xs font-medium text-veda-red lg:mx-5">
          <FileWarning className="h-3.5 w-3.5 shrink-0" />
          No answer was found for Q{question?.number} on the answer sheet.
        </div>
      )}

      {activeRegions.length > 1 && (
        <div className="mx-4 mb-2 flex items-center gap-2 text-xs text-white/70 lg:mx-5">
          <span>Answer spans {activeRegions.length} pages:</span>
          {activeRegions.map((r, i) => (
            <button
              key={i}
              onClick={() => setRegionIndex(i)}
              className={`focus-ring rounded-full px-2.5 py-1 font-medium transition ${
                i === regionIndex ? "bg-veda-orange text-white" : "bg-veda-charcoal-soft text-white/70 hover:bg-white/10"
              }`}
            >
              Page {r.page}
            </button>
          ))}
        </div>
      )}

      <div ref={containerRef} className="flex-1 overflow-auto bg-[#e9e9e7] px-4 py-4 lg:px-6">
        {!pageMeta ? (
          <EmptyState icon={FileWarning} title="No pages to display" description="The answer sheet could not be rendered." />
        ) : (
          <div className="flex justify-center">
            <div ref={wrapperRef} className="relative inline-block" style={{ width: `${zoom}%`, maxWidth: "none" }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={pageMeta.imageUrl}
                alt={`Answer sheet page ${pageMeta.page}`}
                className="block w-full select-none rounded-lg shadow-md"
                draggable={false}
              />
              {activeRegion && activeRegion.page === page && (
                <HighlightOverlay region={activeRegion} label={label} tone={question ? "selected" : "muted"} />
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
