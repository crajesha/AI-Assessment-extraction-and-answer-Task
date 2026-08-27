import { describe, expect, it } from "vitest";
import { heuristicMap, reconcileMappings } from "@/lib/services/mapping";
import { AnswerRecord, MappingRecord, QuestionRecord } from "@/lib/types";

function q(id: string, number: string): QuestionRecord {
  return { id, number, text: `Question ${number}`, order: Number(number) };
}
function a(id: string, detectedQuestionNumber: string | undefined, confidence = 0.9): AnswerRecord {
  return { id, detectedQuestionNumber, text: `Answer for ${detectedQuestionNumber}`, confidence, regions: [{ page: 1, x: 0, y: 0, width: 1, height: 0.1 }], status: "answered" };
}

describe("heuristicMap", () => {
  it("maps answers written out of order back to the correct question", () => {
    const questions = [q("q1", "1"), q("q2", "2"), q("q3", "3"), q("q4", "4"), q("q5", "5")];
    // Student answered in the order 3, 1, 5, 2 and left 4 unanswered.
    const answers = [a("a3", "3"), a("a1", "1"), a("a5", "5"), a("a2", "2")];

    const mappings = heuristicMap(questions, answers);
    const byQuestion = Object.fromEntries(mappings.map((m) => [m.questionId, m.answerId]));

    expect(byQuestion.q1).toBe("a1");
    expect(byQuestion.q2).toBe("a2");
    expect(byQuestion.q3).toBe("a3");
    expect(byQuestion.q4).toBeNull();
    expect(byQuestion.q5).toBe("a5");
  });

  it("marks a question with no matching answer as unanswered", () => {
    const questions = [q("q1", "1"), q("q2", "2")];
    const answers = [a("a1", "1")];
    const mappings = heuristicMap(questions, answers);
    const q2 = mappings.find((m) => m.questionId === "q2")!;
    expect(q2.answerId).toBeNull();
    expect(q2.confidence).toBe(0);
  });

  it("never assigns the same answer to two different questions", () => {
    const questions = [q("q1", "1"), q("q2", "1")]; // pathological duplicate numbering
    const answers = [a("a1", "1")];
    const mappings = heuristicMap(questions, answers);
    const claimants = mappings.filter((m) => m.answerId === "a1");
    expect(claimants).toHaveLength(1);
  });
});

describe("reconcileMappings", () => {
  it("ensures every question appears exactly once in the final mapping", () => {
    const questions = [q("q1", "1"), q("q2", "2"), q("q3", "3")];
    const aiMappings: MappingRecord[] = [{ questionId: "q1", answerId: "a1", confidence: 0.9, method: "semantic" }];
    const fallback: MappingRecord[] = [
      { questionId: "q1", answerId: "a1", confidence: 0.7, method: "explicit-label" },
      { questionId: "q2", answerId: null, confidence: 0, method: "none" },
      { questionId: "q3", answerId: "a3", confidence: 0.6, method: "explicit-label" },
    ];
    const result = reconcileMappings(questions, aiMappings, fallback);
    expect(result.map((m) => m.questionId).sort()).toEqual(["q1", "q2", "q3"]);
  });

  it("resolves conflicts so no answer is claimed by two questions", () => {
    const questions = [q("q1", "1"), q("q2", "2")];
    const aiMappings: MappingRecord[] = [
      { questionId: "q1", answerId: "a1", confidence: 0.95, method: "semantic" },
      { questionId: "q2", answerId: "a1", confidence: 0.5, method: "semantic" }, // conflicting claim, lower confidence
    ];
    const result = reconcileMappings(questions, aiMappings, []);
    const q1 = result.find((m) => m.questionId === "q1")!;
    const q2 = result.find((m) => m.questionId === "q2")!;
    expect(q1.answerId).toBe("a1");
    expect(q2.answerId).toBeNull();
  });
});
