import clsx from "clsx";

export function ScoreBadge({
  score,
  maxMarks,
  unanswered,
}: {
  score: number | null;
  maxMarks: number;
  unanswered?: boolean;
}) {
  if (unanswered || score === null) {
    return (
      <span className="inline-flex items-center rounded-full bg-veda-red-bg px-2.5 py-1 text-xs font-semibold text-veda-red">
        0/{maxMarks}
      </span>
    );
  }

  const ratio = maxMarks > 0 ? score / maxMarks : 0;
  const tone = ratio >= 1 ? "full" : ratio > 0 ? "partial" : "zero";

  return (
    <span
      className={clsx("inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold", {
        "bg-veda-green-bg text-veda-green": tone === "full",
        "bg-veda-orange-badge-bg text-veda-orange-badge-text": tone === "partial",
        "bg-veda-red-bg text-veda-red": tone === "zero",
      })}
    >
      {score}/{maxMarks}
    </span>
  );
}
