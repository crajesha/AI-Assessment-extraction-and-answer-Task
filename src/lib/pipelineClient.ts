"use client";

import { ExtractionResult } from "./types";

export interface PipelineCallbacks {
  onProgress: (stageKey: string, status: "active" | "done" | "error", detail?: string) => void;
  onComplete: (result: ExtractionResult) => void;
  onError: (message: string) => void;
}

export async function runPipelineRequest(questionPaperFile: File, answerSheetFile: File, callbacks: PipelineCallbacks) {
  const form = new FormData();
  form.append("questionPaper", questionPaperFile);
  form.append("answerSheet", answerSheetFile);

  let res: Response;
  try {
    res = await fetch("/api/process", { method: "POST", body: form });
  } catch {
    callbacks.onError("Could not reach the server. Check your connection and try again.");
    return;
  }

  if (!res.body) {
    callbacks.onError("Unexpected server response. Please try again.");
    return;
  }

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";

  while (true) {
    const { value, done } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });

    const parts = buffer.split("\n\n");
    buffer = parts.pop() ?? "";

    for (const part of parts) {
      const line = part.trim();
      if (!line.startsWith("data:")) continue;
      const jsonStr = line.slice(5).trim();
      try {
        const event = JSON.parse(jsonStr);
        if (event.type === "progress") {
          callbacks.onProgress(event.stageKey, event.status, event.detail);
        } else if (event.type === "complete") {
          callbacks.onComplete(event.result as ExtractionResult);
        } else if (event.type === "error") {
          callbacks.onError(event.message || "Processing failed.");
        }
      } catch {
        // ignore malformed chunk boundaries
      }
    }
  }
}
