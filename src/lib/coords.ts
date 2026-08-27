import { NormalizedRegion } from "./types";

/**
 * Converts a normalized (0..1) region into pixel coordinates for a viewer of a given
 * displayed width/height. Because the region is normalized against the ORIGINAL page
 * dimensions (not screen pixels), this stays correct across zoom levels and screen sizes -
 * the caller just needs to pass the current rendered width/height of that page.
 */
export interface PixelRect {
  left: number;
  top: number;
  width: number;
  height: number;
}

export function regionToPixels(region: NormalizedRegion, displayedWidth: number, displayedHeight: number): PixelRect {
  return {
    left: clamp01(region.x) * displayedWidth,
    top: clamp01(region.y) * displayedHeight,
    width: clamp01(region.width) * displayedWidth,
    height: clamp01(region.height) * displayedHeight,
  };
}

/**
 * Converts an absolute pixel box (e.g. detected against a rasterized page of
 * `sourceWidth x sourceHeight`) into a normalized 0..1 region.
 */
export function pixelsToNormalized(
  box: { x: number; y: number; width: number; height: number },
  sourceWidth: number,
  sourceHeight: number,
  page: number
): NormalizedRegion {
  return {
    page,
    x: clamp01(box.x / sourceWidth),
    y: clamp01(box.y / sourceHeight),
    width: clamp01(box.width / sourceWidth),
    height: clamp01(box.height / sourceHeight),
  };
}

function clamp01(n: number): number {
  if (Number.isNaN(n)) return 0;
  return Math.min(1, Math.max(0, n));
}
