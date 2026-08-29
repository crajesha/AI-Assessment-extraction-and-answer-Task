"use client";

import { create } from "zustand";

export type NavSection = "home" | "classroom" | "assignments" | "exams" | "library";

interface NavState {
  section: NavSection;
  setSection: (section: NavSection) => void;
}

export const useNavStore = create<NavState>((set) => ({
  section: "exams",
  setSection: (section) => set({ section }),
}));
