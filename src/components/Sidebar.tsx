"use client";

import { ClipboardList, Grid2x2, LayoutPanelLeft, LibraryBig, Presentation, Settings, Sparkles } from "lucide-react";

const NAV_ITEMS = [
  { label: "Home", icon: Grid2x2 },
  { label: "My Classroom", icon: Presentation },
  { label: "Assignments", icon: LibraryBig },
  { label: "Exams", icon: ClipboardList, active: true },
  { label: "My Library", icon: LibraryBig },
];

export function Sidebar() {
  return (
    <aside className="hidden w-64 shrink-0 flex-col border-r border-veda-card-border bg-veda-card px-4 py-5 lg:flex">
      <div className="mb-6 flex items-center justify-between px-1">
        <div className="flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-veda-charcoal text-sm font-bold text-white">V</span>
          <span className="text-[17px] font-bold text-foreground">VedaAI</span>
        </div>
        <LayoutPanelLeft className="h-4 w-4 text-veda-muted" />
      </div>

      <button className="mb-6 flex items-center justify-center gap-2 rounded-full border-2 border-veda-orange px-4 py-2.5 text-sm font-semibold text-veda-charcoal transition hover:bg-veda-orange-soft/40">
        <Sparkles className="h-4 w-4 text-veda-orange" />
        AI Teacher&apos;s Toolkit
      </button>

      <nav className="flex flex-1 flex-col gap-1">
        {NAV_ITEMS.map((item) => (
          <a
            key={item.label}
            href="#"
            className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-[14px] font-medium transition ${
              item.active ? "bg-[#f3f3f2] text-foreground" : "text-veda-muted hover:bg-[#f7f7f6]"
            }`}
          >
            <item.icon className="h-4 w-4" />
            {item.label}
          </a>
        ))}
      </nav>

      <a href="#" className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-[14px] font-medium text-veda-muted hover:bg-[#f7f7f6]">
        <Settings className="h-4 w-4" />
        Settings
      </a>
    </aside>
  );
}
