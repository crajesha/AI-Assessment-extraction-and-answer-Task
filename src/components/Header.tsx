"use client";

import { useState } from "react";
import { Bell, ChevronLeft, ClipboardList, Grid2x2, HelpCircle, LibraryBig, LogOut, Menu, Presentation, Sparkles, User, X } from "lucide-react";
import { useAuthStore } from "@/lib/authStore";
import { NavSection, useNavStore } from "@/lib/navStore";

const MOBILE_NAV_ITEMS: { label: string; icon: typeof Grid2x2; section: NavSection }[] = [
  { label: "Home", icon: Grid2x2, section: "home" },
  { label: "My Classroom", icon: Presentation, section: "classroom" },
  { label: "Assignments", icon: LibraryBig, section: "assignments" },
  { label: "Exams", icon: ClipboardList, section: "exams" },
  { label: "My Library", icon: LibraryBig, section: "library" },
];

function Avatar({ onClick, size = 28 }: { onClick: () => void; size?: number }) {
  const profile = useAuthStore((s) => s.profile);
  const initial = profile?.name?.[0]?.toUpperCase() || "T";
  return (
    <button
      onClick={onClick}
      aria-label="Open profile menu"
      className="focus-ring flex items-center justify-center overflow-hidden rounded-full bg-veda-charcoal text-xs font-bold text-white"
      style={{ width: size, height: size }}
    >
      {initial}
    </button>
  );
}

function ProfileMenu({ onClose }: { onClose: () => void }) {
  const profile = useAuthStore((s) => s.profile);
  const logout = useAuthStore((s) => s.logout);

  return (
    <div className="absolute right-0 top-11 z-50 w-56 rounded-2xl border border-veda-card-border bg-veda-card p-2 shadow-lg">
      <div className="border-b border-veda-card-border px-3 py-2.5">
        <p className="truncate text-sm font-semibold text-foreground">{profile?.name || "Teacher"}</p>
        <p className="truncate text-xs text-veda-muted">{profile?.email}</p>
      </div>
      <button
        onClick={onClose}
        className="focus-ring flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-sm font-medium text-foreground hover:bg-[#f7f7f6]"
      >
        <User className="h-4 w-4" />
        Profile
      </button>
      <button
        onClick={() => {
          logout();
          onClose();
        }}
        className="focus-ring flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-sm font-medium text-veda-red hover:bg-veda-red-bg"
      >
        <LogOut className="h-4 w-4" />
        Log out
      </button>
    </div>
  );
}

function MobileNavDrawer({ onClose }: { onClose: () => void }) {
  const section = useNavStore((s) => s.section);
  const setSection = useNavStore((s) => s.setSection);
  const logout = useAuthStore((s) => s.logout);

  return (
    <div className="fixed inset-0 z-50 lg:hidden">
      <div className="absolute inset-0 bg-black/30" onClick={onClose} />
      <div className="absolute right-0 top-0 h-full w-72 bg-veda-card p-4 shadow-xl">
        <div className="mb-4 flex items-center justify-between">
          <span className="text-sm font-bold text-foreground">Menu</span>
          <button onClick={onClose} aria-label="Close menu" className="focus-ring rounded-full p-1.5 hover:bg-[#f2f2f1]">
            <X className="h-4 w-4" />
          </button>
        </div>
        <button
          onClick={() => {
            setSection("exams");
            onClose();
          }}
          className="mb-4 flex w-full items-center justify-center gap-2 rounded-full border-2 border-veda-orange px-4 py-2.5 text-sm font-semibold text-veda-charcoal"
        >
          <Sparkles className="h-4 w-4 text-veda-orange" />
          AI Teacher&apos;s Toolkit
        </button>
        <nav className="flex flex-col gap-1">
          {MOBILE_NAV_ITEMS.map((item) => (
            <button
              key={item.label}
              onClick={() => {
                setSection(item.section);
                onClose();
              }}
              className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-left text-[14px] font-medium ${
                section === item.section ? "bg-[#f3f3f2] text-foreground" : "text-veda-muted"
              }`}
            >
              <item.icon className="h-4 w-4" />
              {item.label}
            </button>
          ))}
        </nav>
        <button
          onClick={() => {
            logout();
            onClose();
          }}
          className="mt-4 flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-[14px] font-medium text-veda-red"
        >
          <LogOut className="h-4 w-4" />
          Log out
        </button>
      </div>
    </div>
  );
}

export function Header({ title, showBack, onBack }: { title?: string; showBack?: boolean; onBack?: () => void }) {
  const [profileOpen, setProfileOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);

  return (
    <>
      {/* Mobile app bar */}
      <header className="relative flex items-center justify-between border-b border-veda-card-border bg-veda-card px-4 py-3 lg:hidden">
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
          <div className="relative">
            <Avatar onClick={() => setProfileOpen((v) => !v)} />
            {profileOpen && <ProfileMenu onClose={() => setProfileOpen(false)} />}
          </div>
          <button onClick={() => setDrawerOpen(true)} aria-label="Open menu" className="focus-ring rounded-full p-1">
            <Menu className="h-5 w-5 text-foreground" />
          </button>
        </div>
      </header>

      {/* Desktop top bar */}
      <header className="relative hidden items-center justify-between border-b border-veda-card-border bg-veda-card px-6 py-3.5 lg:flex">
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
          <div className="relative flex items-center gap-2 border-l border-veda-card-border pl-4">
            <ProfileNameButton onToggle={() => setProfileOpen((v) => !v)} />
            {profileOpen && <ProfileMenu onClose={() => setProfileOpen(false)} />}
          </div>
        </div>
      </header>

      {drawerOpen && <MobileNavDrawer onClose={() => setDrawerOpen(false)} />}
    </>
  );
}

function ProfileNameButton({ onToggle }: { onToggle: () => void }) {
  const profile = useAuthStore((s) => s.profile);
  return (
    <button onClick={onToggle} className="focus-ring flex items-center gap-2">
      <Avatar onClick={onToggle} />
      <span className="text-sm font-medium text-foreground">{profile?.name || "Teacher"}</span>
    </button>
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
