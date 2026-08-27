// Core domain types for VedaAI Assessment Extraction & Answer Mapping

export type ConfidenceLevel = "high" | "review" | "low";

export function confidenceLevel(score: number, thresholds = DEFAULT_THRESHOLDS): ConfidenceLevel {
  if (score >= thresholds.high) return "high";
  if (score >= thresholds.review) return "review";
  return "low";
}

export const DEFAULT_THRESHOLDS = {
  high: 0.85,
  review: 0.6,
};

/** Normalized bounding box: all values are 0.0 - 1.0 relative to the page/image dimensions */
export interface NormalizedRegion {
  page: number; // 1-indexed page number within the source document
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface QuestionRecord {
  id: string;
  number: string; // e.g. "11(a)"
  order: number; // printed order, stable sort key
  text: string;
  marks?: number;
  section?: string;
  subPart?: string;
}

export type AnswerStatus = "answered" | "unanswered";

export interface AnswerRecord {
  id: string;
  /** The question number as detected directly from the handwriting, if any (e.g. "Q2", "11(a)") */
  detectedQuestionNumber?: string;
  text: string;
  regions: NormalizedRegion[];
  confidence: number; // 0-1, extraction confidence
  status: AnswerStatus;
}

export interface MappingRecord {
  questionId: string;
  answerId: string | null; // null => unanswered
  confidence: number; // 0-1, mapping confidence
  method: "explicit-label" | "layout" | "semantic" | "manual" | "none";
}

export interface GradingRecord {
  questionId: string;
  maxMarks: number;
  score: number;
  percentage: number;
  feedback: string;
  gradingConfidence: number;
}

export interface UnmatchedAnswer {
  id: string;
  text: string;
  regions: NormalizedRegion[];
  page: number;
  reason: string;
}

export interface PageMeta {
  page: number;
  width: number; // intrinsic pixel width of the rasterized page/image
  height: number; // intrinsic pixel height
  imageUrl: string; // data URL or object URL usable by <img>
}

export interface ExtractionResult {
  questions: QuestionRecord[];
  answers: AnswerRecord[];
  unmatchedAnswers: UnmatchedAnswer[];
  mappings: MappingRecord[];
  grading: GradingRecord[];
  answerSheetPages: PageMeta[];
  meta: {
    provider: "gemini" | "demo";
    generatedAt: string;
    questionPaperFileName: string;
    answerSheetFileName: string;
  };
}

export interface ProcessingStage {
  key: string;
  label: string;
  status: "pending" | "active" | "done" | "error";
  detail?: string;
}

export const PIPELINE_STAGES: { key: string; label: string }[] = [
  { key: "uploading", label: "Uploading documents" },
  { key: "reading-question-paper", label: "Reading question paper" },
  { key: "extracting-questions", label: "Extracting questions" },
  { key: "reading-answer-sheet", label: "Reading answer sheet" },
  { key: "detecting-regions", label: "Detecting answer regions" },
  { key: "mapping-answers", label: "Mapping answers" },
  { key: "grading", label: "Grading & generating feedback" },
  { key: "finalizing", label: "Generating results" },
];
