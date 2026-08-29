import { NextRequest } from "next/server";
import { PipelineError, runExtractionPipeline } from "@/lib/services/pipeline";

export const runtime = "nodejs";
export const maxDuration = 120;

const MAX_FILE_BYTES = Number(process.env.MAX_FILE_SIZE_MB || 10) * 1024 * 1024;
const ALLOWED_TYPES = new Set(["application/pdf", "image/png", "image/jpeg", "image/jpg"]);

function validateFile(file: File | null, label: string): string | null {
  if (!file || file.size === 0) return `${label} is required.`;
  if (file.size > MAX_FILE_BYTES) return `${label} exceeds the ${MAX_FILE_BYTES / (1024 * 1024)}MB limit.`;
  const type = file.type || "";
  const isPdf = type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf");
  const isImage = ALLOWED_TYPES.has(type) || /\.(png|jpe?g)$/i.test(file.name);
  if (!isPdf && !isImage) return `${label} must be a PDF, PNG, or JPG file.`;
  return null;
}

export async function POST(req: NextRequest) {
  const encoder = new TextEncoder();

  const stream = new ReadableStream({
    async start(controller) {
      const send = (event: Record<string, unknown>) => {
        controller.enqueue(encoder.encode(`data: ${JSON.stringify(event)}\n\n`));
      };

      try {
        const form = await req.formData();
        const questionPaperFile = form.get("questionPaper") as File | null;
        const answerSheetFile = form.get("answerSheet") as File | null;

        const qError = validateFile(questionPaperFile, "Question paper");
        const aError = validateFile(answerSheetFile, "Answer sheet");
        if (qError || aError) {
          send({ type: "error", message: [qError, aError].filter(Boolean).join(" ") });
          controller.close();
          return;
        }

        const result = await runExtractionPipeline(questionPaperFile as File, answerSheetFile as File, (stageKey, status, detail) => {
          send({ type: "progress", stageKey, status, detail });
        });

        send({ type: "complete", result });
      } catch (err) {
        console.error("Pipeline error:", err);
        const message =
          err instanceof PipelineError
            ? err.message
            : err instanceof Error
            ? `Processing failed: ${err.message}`
            : "Something went wrong while processing your documents. Please try again with clearer scans.";
        send({ type: "error", message });
      } finally {
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
    },
  });
}
