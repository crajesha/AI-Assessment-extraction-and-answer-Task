import { QuestionRecord } from "../types";

/**
 * Parses a printed question number like "11(a)", "13 (c)", "Q4", "12" into a
 * sortable [mainNumber, subLetterCode] tuple, so that sub-parts stay grouped and
 * ordered (11(a) < 11(b) < 12) even if the AI's `order` field is noisy or missing.
 */
export function parseQuestionNumber(raw: string): { main: number; sub: string } {
  const cleaned = raw.trim().replace(/^Q\.?\s*/i, "");
  const match = cleaned.match(/(\d+(?:\.\d+)?)\s*\(?\s*([a-zA-Z]?)\s*\)?/);
  if (!match) return { main: Number.MAX_SAFE_INTEGER, sub: "" };
  return { main: parseFloat(match[1]), sub: (match[2] || "").toLowerCase() };
}

export function questionSortKey(q: Pick<QuestionRecord, "number" | "order">): number {
  const { main, sub } = parseQuestionNumber(q.number);
  const subOffset = sub ? (sub.charCodeAt(0) - 96) / 100 : 0; // a=0.01, b=0.02, ...
  return main + subOffset;
}

/** Returns a new array sorted by printed order, deriving order from the number when needed. */
export function sortQuestionsByPrintedOrder(questions: QuestionRecord[]): QuestionRecord[] {
  return [...questions].sort((a, b) => {
    const aKey = Number.isFinite(a.order) ? a.order : questionSortKey(a);
    const bKey = Number.isFinite(b.order) ? b.order : questionSortKey(b);
    if (aKey !== bKey) return aKey - bKey;
    return questionSortKey(a) - questionSortKey(b);
  });
}

/** Ensures every question has a stable, unique, deterministic ID derived from its number. */
export function assignStableIds(questions: Omit<QuestionRecord, "id">[]): QuestionRecord[] {
  const seen = new Map<string, number>();
  return questions.map((q) => {
    const base = `q_${q.number.replace(/[^a-z0-9]+/gi, "_").toLowerCase()}`;
    const count = seen.get(base) ?? 0;
    seen.set(base, count + 1);
    const id = count === 0 ? base : `${base}_${count}`;
    return { ...q, id };
  });
}
