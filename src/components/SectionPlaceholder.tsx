"use client";

import { LucideIcon } from "lucide-react";
import { useNavStore } from "@/lib/navStore";
import { ArrowRight } from "lucide-react";

export function SectionPlaceholder({ icon: Icon, title, description }: { icon: LucideIcon; title: string; description: string }) {
  const setSection = useNavStore((s) => s.setSection);

  return (
    <div className="mx-auto flex w-full max-w-md flex-1 flex-col items-center justify-center px-6 py-20 text-center">
      <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-veda-orange-soft text-veda-orange">
        <Icon className="h-6 w-6" />
      </span>
      <h1 className="mt-4 text-xl font-bold text-foreground">{title}</h1>
      <p className="mt-1.5 text-sm text-veda-muted">{description}</p>
      <button
        onClick={() => setSection("exams")}
        className="focus-ring mt-6 flex items-center gap-2 rounded-full bg-veda-charcoal px-5 py-2.5 text-sm font-semibold text-white"
      >
        Go to Exams
        <ArrowRight className="h-4 w-4" />
      </button>
    </div>
  );
}
