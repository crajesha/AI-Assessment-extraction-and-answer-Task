import { describe, expect, it } from "vitest";
import { pixelsToNormalized, regionToPixels } from "@/lib/coords";
import { NormalizedRegion } from "@/lib/types";

describe("regionToPixels", () => {
  const region: NormalizedRegion = { page: 1, x: 0.1, y: 0.2, width: 0.5, height: 0.25 };

  it.each([
    [1240, 1754, 0.5], // 50% zoom of a 2480x3508 original
    [2480, 3508, 1.0], // 100%
    [3720, 5262, 1.5], // 150%
    [4960, 7016, 2.0], // 200%
  ])("stays proportionally correct at displayed size %ix%i (zoom x%s)", (w, h) => {
    const rect = regionToPixels(region, w, h);
    // The region always covers the same FRACTION of the displayed page, at any zoom.
    expect(rect.left / w).toBeCloseTo(region.x, 5);
    expect(rect.top / h).toBeCloseTo(region.y, 5);
    expect(rect.width / w).toBeCloseTo(region.width, 5);
    expect(rect.height / h).toBeCloseTo(region.height, 5);
  });

  it("clamps out-of-range values into 0..1", () => {
    const rect = regionToPixels({ page: 1, x: -0.2, y: 1.4, width: 2, height: -1 }, 1000, 1000);
    expect(rect.left).toBe(0);
    expect(rect.top).toBe(1000);
    expect(rect.width).toBe(1000);
    expect(rect.height).toBe(0);
  });
});

describe("pixelsToNormalized", () => {
  it("round-trips with regionToPixels", () => {
    const original = { x: 300, y: 450, width: 800, height: 200 };
    const sourceWidth = 2480;
    const sourceHeight = 3508;
    const normalized = pixelsToNormalized(original, sourceWidth, sourceHeight, 1);
    const back = regionToPixels(normalized, sourceWidth, sourceHeight);
    expect(back.left).toBeCloseTo(original.x, 5);
    expect(back.top).toBeCloseTo(original.y, 5);
    expect(back.width).toBeCloseTo(original.width, 5);
    expect(back.height).toBeCloseTo(original.height, 5);
  });
});
