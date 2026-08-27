import { AnswerRecord, GradingRecord, MappingRecord, QuestionRecord, UnmatchedAnswer } from "../types";

export interface PageImage {
  page: number; // 1-indexed
  width: number;
  height: number;
  /** base64-encoded image bytes (no data: prefix) */
  base64: string;
  mimeType: "image/png" | "image/jpeg";
}

export interface QuestionExtractionInput {
  pages: PageImage[];
}

export interface QuestionExtractionOutput {
  questions: QuestionRecord[];
}

export interface AnswerExtractionInput {
  pages: PageImage[];
  questions: QuestionRecord[];
}

export interface AnswerExtractionOutput {
  answers: AnswerRecord[];
  unmatchedAnswers: UnmatchedAnswer[];
}

export interface MappingInput {
  questions: QuestionRecord[];
  answers: AnswerRecord[];
}

export interface MappingOutput {
  mappings: MappingRecord[];
}

export interface GradingInput {
  questions: QuestionRecord[];
  answers: AnswerRecord[];
  mappings: MappingRecord[];
}

export interface GradingOutput {
  grading: GradingRecord[];
}

/**
 * Abstraction over any multimodal AI backend capable of powering the extraction pipeline.
 * Concrete implementations: GeminiProvider (production), DemoProvider (offline fallback).
 * Keeping this interface AI-agnostic means the provider can be swapped (e.g. for
 * an OptionalClaudeProvider) without touching UI or API route code.
 */
export interface AIProvider {
  readonly id: "gemini" | "demo";
  extractQuestions(input: QuestionExtractionInput): Promise<QuestionExtractionOutput>;
  extractAnswers(input: AnswerExtractionInput): Promise<AnswerExtractionOutput>;
  mapAnswers(input: MappingInput): Promise<MappingOutput>;
  gradeAnswers(input: GradingInput): Promise<GradingOutput>;
}
