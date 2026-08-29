import "server-only";
import { PageImage } from "../ai/provider";
import { PageMeta } from "../types";

export interface RasterizedDocument {
  pages: PageImage[];
  pageMeta: PageMeta[];
}

const MAX_DIMENSION = 1600; // cap so requests to the AI stay fast & within limits

/**
 * Renders an uploaded file (PDF or image) into per-page images.
 * - Images are used as-is (single "page").
 * - PDFs are rasterized page-by-page using pdfjs-dist + node canvas, preserving the
 *   original pixel dimensions used later for normalized-coordinate math.
 */
export async function rasterizeDocument(file: File): Promise<RasterizedDocument> {
  const buffer = Buffer.from(await file.arrayBuffer());

  if (file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf")) {
    return rasterizePdf(buffer);
  }
  return rasterizeImage(buffer, file.type || "image/png");
}

async function rasterizeImage(buffer: Buffer, mimeType: string): Promise<RasterizedDocument> {
  // No native `canvas` dependency needed here: read intrinsic dimensions directly and
  // pass the original bytes straight through to both the viewer and the AI, avoiding a
  // re-encode step that has historically been the least portable part of this pipeline
  // on serverless hosts.
  const { default: sizeOf } = await import("image-size");
  const dims = sizeOf(new Uint8Array(buffer));
  const width = dims.width;
  const height = dims.height;

  const normalizedMime: PageImage["mimeType"] = mimeType === "image/jpeg" || mimeType === "image/jpg" ? "image/jpeg" : "image/png";
  const base64 = buffer.toString("base64");
  const dataUrl = `data:${normalizedMime};base64,${base64}`;

  return {
    pages: [{ page: 1, width, height, base64, mimeType: normalizedMime }],
    pageMeta: [{ page: 1, width, height, imageUrl: dataUrl }],
  };
}

async function rasterizePdf(buffer: Buffer): Promise<RasterizedDocument> {
  // pdfjs-dist v6 ships ESM-only; dynamic import works from a Node.js API route.
  const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");

  let nodeCanvas: typeof import("canvas");
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    nodeCanvas = require("canvas");
  } catch {
    throw new Error(
      "PDF rendering is unavailable in this environment (the native `canvas` module failed to load). " +
        "Please upload the question paper / answer sheet as PNG or JPG images instead of PDF, or redeploy with canvas support."
    );
  }
  const { createCanvas, DOMMatrix, ImageData } = nodeCanvas;

  // pdfjs-dist's rendering path calls browser globals (DOMMatrix, ImageData, Path2D)
  // that don't exist in Node by default. `canvas` ships polyfills for them - without
  // this, page.render() throws "DOMMatrix is not defined" before anything is drawn.
  const g = globalThis as unknown as Record<string, unknown>;
  if (!g.DOMMatrix) g.DOMMatrix = DOMMatrix;
  if (!g.ImageData) g.ImageData = ImageData;
  if (!g.Path2D) {
    try {
      // eslint-disable-next-line @typescript-eslint/no-require-imports
      g.Path2D = require("canvas").Path2D;
    } catch {
      // Not all canvas versions export Path2D; pdfjs falls back gracefully if unused.
    }
  }

  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const path = require("path");
  pdfjs.GlobalWorkerOptions.workerSrc = path.join(
    process.cwd(),
    "node_modules/pdfjs-dist/legacy/build/pdf.worker.mjs"
  );

  const loadingTask = pdfjs.getDocument({
    data: new Uint8Array(buffer),
    useSystemFonts: true,
  } as never);
  const doc = await loadingTask.promise;

  const pages: PageImage[] = [];
  const pageMeta: PageMeta[] = [];

  for (let pageNum = 1; pageNum <= doc.numPages; pageNum++) {
    const page = await doc.getPage(pageNum);
    const baseViewport = page.getViewport({ scale: 1 });
    const scale = Math.min(2, MAX_DIMENSION / Math.max(baseViewport.width, baseViewport.height));
    const viewport = page.getViewport({ scale: Math.max(scale, 1) });

    const canvas = createCanvas(Math.ceil(viewport.width), Math.ceil(viewport.height));
    const ctx = canvas.getContext("2d");
    await page.render({ canvasContext: ctx, viewport, canvas } as never).promise;

    const pngBuffer: Buffer = canvas.toBuffer("image/png");
    const base64 = pngBuffer.toString("base64");
    const dataUrl = `data:image/png;base64,${base64}`;

    pages.push({ page: pageNum, width: canvas.width, height: canvas.height, base64, mimeType: "image/png" });
    pageMeta.push({ page: pageNum, width: canvas.width, height: canvas.height, imageUrl: dataUrl });
  }

  return { pages, pageMeta };
}
