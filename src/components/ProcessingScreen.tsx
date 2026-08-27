"use client";

import { Check, Loader2, Sparkles } from "lucide-react";
import { useAppStore } from "@/lib/store";

export function ProcessingScreen() {
  const stages = useAppStore((s) => s.stages);

  return (
    <div className="mx-auto flex w-full max-w-md flex-1 flex-col items-center justify-center px-6 py-16 text-center">
      <div className="relative mb-6 flex h-24 w-24 items-center justify-center">
        <span className="absolute inset-0 animate-ping rounded-full bg-veda-orange/10" />
        <Sparkles className="h-16 w-16 text-veda-orange" strokeWidth={1.5} />
      </div>
      <h2 className="text-2xl font-bold text-foreground">Extracting&hellip;</h2>
      <p className="mt-1 text-sm text-veda-muted">This may take a while</p>

      <div className="mt-10 w-full space-y-3 text-left">
        {stages.map((stage) => (
          <div key={stage.key} className="flex items-center gap-3 rounded-xl border border-veda-card-border bg-veda-card px-4 py-3">
            <span
              className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full ${
                stage.status === "done"
                  ? "bg-veda-green-bg text-veda-green"
                  : stage.status === "active"
                  ? "bg-veda-orange-soft text-veda-orange"
                  : stage.status === "error"
                  ? "bg-veda-red-bg text-veda-red"
                  : "bg-[#f2f2f1] text-veda-muted"
              }`}
            >
              {stage.status === "done" && <Check className="h-3.5 w-3.5" />}
              {stage.status === "active" && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              {stage.status === "pending" && <span className="h-1.5 w-1.5 rounded-full bg-current" />}
              {stage.status === "error" && <span className="text-xs">!</span>}
            </span>
            <div className="min-w-0 flex-1">
              <p className={`text-sm font-medium ${stage.status === "pending" ? "text-veda-muted" : "text-foreground"}`}>{stage.label}</p>
              {stage.detail && <p className="truncate text-xs text-veda-muted">{stage.detail}</p>}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
