"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

export interface TeacherProfile {
  name: string;
  email: string;
}

interface AuthState {
  isAuthenticated: boolean;
  profile: TeacherProfile | null;
  login: (email: string, name?: string) => void;
  logout: () => void;
}

/**
 * The assignment requires no backend/database, so this is intentionally a lightweight
 * client-side session (no password verification against a server) rather than real
 * authentication. It exists purely to give the app a working login gate + profile,
 * matching the requested product experience.
 */
export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      isAuthenticated: false,
      profile: null,
      login: (email, name) =>
        set({
          isAuthenticated: true,
          profile: { email, name: name || deriveNameFromEmail(email) },
        }),
      logout: () => set({ isAuthenticated: false, profile: null }),
    }),
    { name: "vedaai-auth" }
  )
);

function deriveNameFromEmail(email: string): string {
  const local = email.split("@")[0] || "Teacher";
  return local
    .replace(/[._-]+/g, " ")
    .split(" ")
    .filter(Boolean)
    .map((w) => w[0].toUpperCase() + w.slice(1))
    .join(" ");
}
