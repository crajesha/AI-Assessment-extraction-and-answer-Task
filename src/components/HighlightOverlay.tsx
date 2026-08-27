import { NormalizedRegion } from "@/lib/types";

/**
 * Renders a highlight box for a normalized region (0..1 relative to the ORIGINAL page).
 * Because the wrapping element exactly matches the rendered <img>'s box (see
 * AnswerSheetViewer), left/top/width/height expressed as percentages of that box are
 * mathematically identical to converting normalized coords -> current pixel size at
 * whatever zoom level is active. This is what keeps the highlight aligned across zoom,
 * resize, and page changes without any recalculation.
 */
export function HighlightOverlay({ region, label, tone = "selected" }: { region: NormalizedRegion; label?: string; tone?: "selected" | "muted" }) {
  return (
    <div
      className="pointer-events-none absolute"
      style={{
        left: `${region.x * 100}%`,
        top: `${region.y * 100}%`,
        width: `${region.width * 100}%`,
        height: `${region.height * 100}%`,
      }}
    >
      {label && (
        <span className="absolute -top-6 left-0 rounded-full bg-veda-green px-2.5 py-0.5 text-[11px] font-bold text-white shadow-sm">
          {label}
        </span>
      )}
      <div
        className={
          tone === "selected"
            ? "h-full w-full rounded-md border-2 border-veda-green bg-veda-green/10 shadow-[0_0_0_2px_rgba(52,209,122,0.15)]"
            : "h-full w-full rounded-md border-2 border-dashed border-veda-orange/70 bg-veda-orange/5"
        }
      />
    </div>
  );
}
