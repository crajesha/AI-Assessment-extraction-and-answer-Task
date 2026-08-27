"use client";

import { create } from "zustand";
import { ExtractionResult, PIPELINE_STAGES, ProcessingStage } from "./types";

export type AppPhase = "upload" | "processing" | "results";

interface AppState {
  phase: AppPhase;
  questionPaperFile: File | null;
  answerSheetFile: File | null;
  stages: ProcessingStage[];
  result: ExtractionResult | null;
  error: string | null;
  selectedQuestionId: string | null;
  selectedUnmatchedId: string | null;
  regionIndex: number;
  activeMobileTab: "questions" | "answerSheet";

  setQuestionPaperFile: (f: File | null) => void;
  setAnswerSheetFile: (f: File | null) => void;
  startProcessing: () => void;
  updateStage: (stageKey: string, status: ProcessingStage["status"], detail?: string) => void;
  setResult: (result: ExtractionResult) => void;
  setError: (message: string) => void;
  selectQuestion: (questionId: string | null) => void;
  selectUnmatched: (unmatchedId: string | null) => void;
  setRegionIndex: (i: number) => void;
  setMobileTab: (tab: "questions" | "answerSheet") => void;
  reset: () => void;
}

const initialStages: ProcessingStage[] = PIPELINE_STAGES.map((s) => ({ ...s, status: "pending" }));

export const useAppStore = create<AppState>((set) => ({
  phase: "upload",
  questionPaperFile: null,
  answerSheetFile: null,
  stages: initialStages,
  result: null,
  error: null,
  selectedQuestionId: null,
  selectedUnmatchedId: null,
  regionIndex: 0,
  activeMobileTab: "questions",

  setQuestionPaperFile: (f) => set({ questionPaperFile: f }),
  setAnswerSheetFile: (f) => set({ answerSheetFile: f }),

  startProcessing: () => set({ phase: "processing", stages: initialStages, error: null }),

  updateStage: (stageKey, status, detail) =>
    set((state) => ({
      stages: state.stages.map((s) => (s.key === stageKey ? { ...s, status, detail } : s)),
    })),

  setResult: (result) =>
    set({
      phase: "results",
      result,
      selectedQuestionId: result.questions[0]?.id ?? null,
    }),

  setError: (message) => set({ phase: "upload", error: message }),

  selectQuestion: (questionId) =>
    set({ selectedQuestionId: questionId, selectedUnmatchedId: null, regionIndex: 0, activeMobileTab: "answerSheet" }),

  selectUnmatched: (unmatchedId) =>
    set({ selectedUnmatchedId: unmatchedId, selectedQuestionId: null, regionIndex: 0, activeMobileTab: "answerSheet" }),

  setRegionIndex: (i) => set({ regionIndex: i }),

  setMobileTab: (tab) => set({ activeMobileTab: tab }),

  reset: () =>
    set({
      phase: "upload",
      questionPaperFile: null,
      answerSheetFile: null,
      stages: initialStages,
      result: null,
      error: null,
      selectedQuestionId: null,
      selectedUnmatchedId: null,
      regionIndex: 0,
      activeMobileTab: "questions",
    }),
}));
