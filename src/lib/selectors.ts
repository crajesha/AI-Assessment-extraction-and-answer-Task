import { AnswerRecord, ExtractionResult, GradingRecord, MappingRecord } from "./types";

export interface QuestionViewData {
  mapping: MappingRecord | null;
  answer: AnswerRecord | null;
  grading: GradingRecord | null;
}

export function getQuestionViewData(result: ExtractionResult, questionId: string): QuestionViewData {
  const mapping = result.mappings.find((m) => m.questionId === questionId) || null;
  const answer = mapping?.answerId ? result.answers.find((a) => a.id === mapping.answerId) || null : null;
  const grading = result.grading.find((g) => g.questionId === questionId) || null;
  return { mapping, answer, grading };
}
