"use client";

import { ClipboardList, Grid2x2, LayoutPanelLeft, LibraryBig, Presentation, Settings, Sparkles } from "lucide-react";
import { NavSection, useNavStore } from "@/lib/navStore";

const NAV_ITEMS: { label: string; icon: typeof Grid2x2; section: NavSection }[] = [
  { label: "Home", icon: Grid2x2, section: "home" },
  { label: "My Classroom", icon: Presentation, section: "classroom" },
  { label: "Assignments", icon: LibraryBig, section: "assignments" },
  { label: "Exams", icon: ClipboardList, section: "exams" },
  { label: "My Library", icon: LibraryBig, section: "library" },
];

export function Sidebar() {
  const section = useNavStore((s) => s.section);
  const setSection = useNavStore((s) => s.setSection);

  return (
    <aside className="hidden w-64 shrink-0 flex-col border-r border-veda-card-border bg-veda-card px-4 py-5 lg:flex">
      <div className="mb-6 flex items-center justify-between px-1">
        <div className="flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-veda-charcoal text-sm font-bold text-white">V</span>
          <span className="text-[17px] font-bold text-foreground">VedaAI</span>
        </div>
        <LayoutPanelLeft className="h-4 w-4 text-veda-muted" />
      </div>

      <button
        onClick={() => setSection("exams")}
        className="mb-6 flex items-center justify-center gap-2 rounded-full border-2 border-veda-orange px-4 py-2.5 text-sm font-semibold text-veda-charcoal transition hover:bg-veda-orange-soft/40"
      >
        <Sparkles className="h-4 w-4 text-veda-orange" />
        AI Teacher&apos;s Toolkit
      </button>

      <nav className="flex flex-1 flex-col gap-1">
        {NAV_ITEMS.map((item) => (
          <button
            key={item.label}
            onClick={() => setSection(item.section)}
            className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-left text-[14px] font-medium transition ${
              section === item.section ? "bg-[#f3f3f2] text-foreground" : "text-veda-muted hover:bg-[#f7f7f6]"
            }`}
          >
            <item.icon className="h-4 w-4" />
            {item.label}
          </button>
        ))}
      </nav>

      <button className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-left text-[14px] font-medium text-veda-muted hover:bg-[#f7f7f6]">
        <Settings className="h-4 w-4" />
        Settings
      </button>
    </aside>
  );
}
