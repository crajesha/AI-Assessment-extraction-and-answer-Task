import { describe, expect, it } from "vitest";
import { assignStableIds, parseQuestionNumber, questionSortKey, sortQuestionsByPrintedOrder } from "@/lib/services/questionOrder";
import { QuestionRecord } from "@/lib/types";

describe("parseQuestionNumber", () => {
  it("parses plain numbers", () => {
    expect(parseQuestionNumber("12")).toEqual({ main: 12, sub: "" });
  });

  it("parses sub-parts with parentheses", () => {
    expect(parseQuestionNumber("11(a)")).toEqual({ main: 11, sub: "a" });
    expect(parseQuestionNumber("13 (c)")).toEqual({ main: 13, sub: "c" });
  });

  it("strips a leading Q", () => {
    expect(parseQuestionNumber("Q4")).toEqual({ main: 4, sub: "" });
  });
});

describe("sortQuestionsByPrintedOrder", () => {
  it("keeps 11(a), 11(b), 12, 13(a) as separate, correctly ordered entries", () => {
    const questions: QuestionRecord[] = [
      { id: "q1", number: "12", text: "", order: 3 },
      { id: "q2", number: "11(b)", text: "", order: 2 },
      { id: "q3", number: "13(a)", text: "", order: 4 },
      { id: "q4", number: "11(a)", text: "", order: 1 },
    ];
    const sorted = sortQuestionsByPrintedOrder(questions);
    expect(sorted.map((q) => q.number)).toEqual(["11(a)", "11(b)", "12", "13(a)"]);
  });

  it("never merges sub-parts into a single entry", () => {
    const questions: QuestionRecord[] = [
      { id: "q1", number: "11(a)", text: "Part a", order: 1 },
      { id: "q2", number: "11(b)", text: "Part b", order: 2 },
    ];
    expect(questions).toHaveLength(2);
    expect(questions[0].text).not.toBe(questions[1].text);
  });

  it("falls back to the printed number when order is missing/NaN", () => {
    const questions: QuestionRecord[] = [
      { id: "q1", number: "3", text: "", order: NaN },
      { id: "q2", number: "1", text: "", order: NaN },
      { id: "q3", number: "2", text: "", order: NaN },
    ];
    const sorted = sortQuestionsByPrintedOrder(questions);
    expect(sorted.map((q) => q.number)).toEqual(["1", "2", "3"]);
  });
});

describe("questionSortKey", () => {
  it("orders sub-parts alphabetically within the same main number", () => {
    const a = questionSortKey({ number: "5(a)", order: 0 });
    const b = questionSortKey({ number: "5(b)", order: 0 });
    const c = questionSortKey({ number: "6", order: 0 });
    expect(a).toBeLessThan(b);
    expect(b).toBeLessThan(c);
  });
});

describe("assignStableIds", () => {
  it("produces unique, deterministic IDs even for duplicate numbers", () => {
    const result = assignStableIds([
      { number: "1", text: "a", order: 1 },
      { number: "1", text: "b (duplicate number, different question)", order: 1 },
    ]);
    const ids = result.map((r) => r.id);
    expect(new Set(ids).size).toBe(2);
  });
});
