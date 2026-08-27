import { AnswerRecord, ConfidenceLevel, DEFAULT_THRESHOLDS, MappingRecord, QuestionRecord, confidenceLevel } from "../types";
import { parseQuestionNumber } from "./questionOrder";

export interface MappingThresholds {
  high: number;
  review: number;
}

/**
 * Heuristic matcher used as a deterministic fallback/safety-net: tries to line up an
 * answer's detected question label with a question's printed number. This runs
 * independently of the AI mapping call so tests can validate matching logic (including
 * out-of-order answers) without needing network access, and so the pipeline can fill in
 * any question the AI mapping step missed.
 */
export function heuristicMap(questions: QuestionRecord[], answers: AnswerRecord[]): MappingRecord[] {
  const usedAnswerIds = new Set<string>();
  const mappings: MappingRecord[] = [];

  for (const q of questions) {
    const qKey = parseQuestionNumber(q.number);
    const match = answers.find((a) => {
      if (usedAnswerIds.has(a.id) || !a.detectedQuestionNumber) return false;
      const aKey = parseQuestionNumber(a.detectedQuestionNumber);
      return aKey.main === qKey.main && aKey.sub === qKey.sub;
    });

    if (match) {
      usedAnswerIds.add(match.id);
      mappings.push({ questionId: q.id, answerId: match.id, confidence: Math.max(match.confidence, 0.85), method: "explicit-label" });
    } else {
      mappings.push({ questionId: q.id, answerId: null, confidence: 0, method: "none" });
    }
  }

  return mappings;
}

/**
 * Ensures the final mapping set is well-formed:
 * - every question appears exactly once
 * - no answer is claimed by more than one question (first/highest-confidence wins)
 */
export function reconcileMappings(questions: QuestionRecord[], aiMappings: MappingRecord[], fallback: MappingRecord[]): MappingRecord[] {
  const byQuestion = new Map<string, MappingRecord>();
  for (const m of fallback) byQuestion.set(m.questionId, m);
  for (const m of aiMappings) {
    // Prefer AI mapping when it has a real answer and reasonable confidence; otherwise keep fallback.
    const existing = byQuestion.get(m.questionId);
    if (!existing || (m.answerId && m.confidence >= (existing.confidence ?? 0))) {
      byQuestion.set(m.questionId, m);
    }
  }

  const claimedAnswers = new Map<string, string>(); // answerId -> questionId that won it
  const result: MappingRecord[] = [];
  for (const q of questions) {
    const m = byQuestion.get(q.id) || { questionId: q.id, answerId: null, confidence: 0, method: "none" as const };
    if (m.answerId) {
      const currentOwner = claimedAnswers.get(m.answerId);
      if (currentOwner && currentOwner !== q.id) {
        // Conflict: answer already claimed by a higher-priority question, demote this one.
        result.push({ ...m, answerId: null, confidence: 0, method: "none" });
        continue;
      }
      claimedAnswers.set(m.answerId, q.id);
    }
    result.push(m);
  }
  return result;
}

export function mappingConfidenceLevel(confidence: number, thresholds: MappingThresholds = DEFAULT_THRESHOLDS): ConfidenceLevel {
  return confidenceLevel(confidence, thresholds);
}
