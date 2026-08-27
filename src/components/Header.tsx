"use client";

import { Bell, ChevronLeft, HelpCircle, Menu, Sparkles } from "lucide-react";

export function Header({
  title,
  showBack,
  onBack,
}: {
  title?: string;
  showBack?: boolean;
  onBack?: () => void;
}) {
  return (
    <>
      {/* Mobile app bar */}
      <header className="flex items-center justify-between border-b border-veda-card-border bg-veda-card px-4 py-3 lg:hidden">
        <div className="flex items-center gap-2">
          {showBack ? (
            <button onClick={onBack} aria-label="Go back" className="focus-ring -ml-1 rounded-full p-1">
              <ChevronLeft className="h-5 w-5 text-foreground" />
            </button>
          ) : null}
          <span className="flex h-7 w-7 items-center justify-center rounded-md bg-veda-charcoal text-xs font-bold text-white">V</span>
          <span className="text-[15px] font-bold text-foreground">VedaAI</span>
        </div>
        <div className="flex items-center gap-3">
          <div className="relative">
            <Bell className="h-5 w-5 text-foreground" />
            <span className="absolute -right-0.5 -top-0.5 h-2 w-2 rounded-full bg-veda-orange" />
          </div>
          <span className="h-7 w-7 overflow-hidden rounded-full bg-veda-charcoal" />
          <Menu className="h-5 w-5 text-foreground" />
        </div>
      </header>

      {/* Desktop top bar */}
      <header className="hidden items-center justify-between border-b border-veda-card-border bg-veda-card px-6 py-3.5 lg:flex">
        <div className="flex items-center gap-2 text-sm text-veda-muted">
          {showBack ? (
            <button onClick={onBack} aria-label="Go back" className="focus-ring -ml-1 rounded-full p-1 hover:bg-[#f2f2f1]">
              <ChevronLeft className="h-4 w-4 text-foreground" />
            </button>
          ) : null}
          <ClipboardIcon />
          <span className="font-medium text-foreground">{title || "Exams"}</span>
        </div>
        <div className="flex items-center gap-4">
          <HelpCircle className="h-4.5 w-4.5 text-veda-muted" />
          <div className="relative">
            <Bell className="h-4.5 w-4.5 text-veda-muted" />
            <span className="absolute -right-0.5 -top-0.5 h-1.5 w-1.5 rounded-full bg-veda-orange" />
          </div>
          <Sparkles className="h-4.5 w-4.5 text-veda-orange" />
          <div className="flex items-center gap-2 border-l border-veda-card-border pl-4">
            <span className="h-7 w-7 overflow-hidden rounded-full bg-veda-charcoal" />
            <span className="text-sm font-medium text-foreground">Teacher</span>
          </div>
        </div>
      </header>
    </>
  );
}

function ClipboardIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" className="text-veda-muted">
      <rect x="5" y="4" width="14" height="17" rx="2" stroke="currentColor" strokeWidth="1.6" />
      <path d="M9 4V3a1 1 0 011-1h4a1 1 0 011 1v1" stroke="currentColor" strokeWidth="1.6" />
    </svg>
  );
}
