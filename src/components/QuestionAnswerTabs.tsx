"use client";

import clsx from "clsx";
import { useAppStore } from "@/lib/store";

export function QuestionAnswerTabs() {
  const activeMobileTab = useAppStore((s) => s.activeMobileTab);
  const setMobileTab = useAppStore((s) => s.setMobileTab);

  return (
    <div className="flex gap-1 rounded-full bg-[#e9e9e7] p-1 lg:hidden">
      <button
        onClick={() => setMobileTab("questions")}
        className={clsx(
          "flex-1 rounded-full py-2 text-sm font-semibold transition",
          activeMobileTab === "questions" ? "bg-veda-charcoal text-white" : "text-veda-muted"
        )}
      >
        Questions
      </button>
      <button
        onClick={() => setMobileTab("answerSheet")}
        className={clsx(
          "flex-1 rounded-full py-2 text-sm font-semibold transition",
          activeMobileTab === "answerSheet" ? "bg-veda-charcoal text-white" : "text-veda-muted"
        )}
      >
        Answer Sheet
      </button>
    </div>
  );
}
