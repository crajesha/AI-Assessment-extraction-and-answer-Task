import {
  AIProvider,
  AnswerExtractionInput,
  AnswerExtractionOutput,
  GradingInput,
  GradingOutput,
  MappingInput,
  MappingOutput,
  QuestionExtractionOutput,
} from "./provider";
import { AnswerRecord, GradingRecord, MappingRecord, QuestionRecord } from "../types";

/**
 * DEMO MODE — used only when GEMINI_API_KEY is not configured, so the app remains
 * exercisable without a key. Clearly labelled as demo data everywhere it is surfaced
 * in the UI (see meta.provider === "demo"). Not used in the production pipeline once
 * a real key is present.
 */
const DEMO_QUESTIONS: Omit<QuestionRecord, "id">[] = [
  { number: "1", order: 1, text: "Which of the following organelles is primarily involved in photosynthesis?", marks: 2 },
  { number: "2", order: 2, text: "Which blood vessel carries blood away from the heart?", marks: 2 },
  {
    number: "3",
    order: 3,
    text: "Explain the role of chloroplasts in photosynthesis, naming the main pigments involved and briefly outlining the two major stages of the process.",
    marks: 2,
  },
  {
    number: "4",
    order: 4,
    text: "Describe the flow of blood through the human heart starting from the right atrium and ending at the aorta; include the names of valves crossed.",
    marks: 2,
  },
  {
    number: "5",
    order: 5,
    text: "Draw a labelled diagram of an alveolus showing capillaries and air space (label alveolar sac, capillary, and direction of gas exchange).",
    marks: 2,
  },
  {
    number: "6",
    order: 6,
    text: "Draw a neat labelled diagram of the human digestive system (stomach, small intestine, large intestine, liver, pancreas) and label the site where most absorption occurs.",
    marks: 5,
  },
];

export class DemoProvider implements AIProvider {
  readonly id = "demo" as const;

  async extractQuestions(): Promise<QuestionExtractionOutput> {
    const questions: QuestionRecord[] = DEMO_QUESTIONS.map((q, i) => ({ ...q, id: `q_demo_${i + 1}` }));
    return { questions };
  }

  async extractAnswers({ questions }: AnswerExtractionInput): Promise<AnswerExtractionOutput> {
    const answers: AnswerRecord[] = [];
    const answered = questions.slice(0, Math.max(1, questions.length - 1)); // leave last question unanswered for edge-case demo
    answered.forEach((q, i) => {
      answers.push({
        id: `answer_demo_${i + 1}`,
        detectedQuestionNumber: q.number,
        text: `[Demo] Sample handwritten answer transcription for Q${q.number}.`,
        confidence: 0.9 - i * 0.03,
        regions: [{ page: 1, x: 0.06, y: 0.08 + i * 0.14, width: 0.88, height: 0.12 }],
        status: "answered",
      });
    });
    return { answers, unmatchedAnswers: [] };
  }

  async mapAnswers({ questions, answers }: MappingInput): Promise<MappingOutput> {
    const mappings: MappingRecord[] = questions.map((q) => {
      const a = answers.find((x) => x.detectedQuestionNumber === q.number);
      return a
        ? { questionId: q.id, answerId: a.id, confidence: 0.92, method: "explicit-label" as const }
        : { questionId: q.id, answerId: null, confidence: 0, method: "none" as const };
    });
    return { mappings };
  }

  async gradeAnswers({ questions, mappings }: GradingInput): Promise<GradingOutput> {
    const grading: GradingRecord[] = mappings
      .filter((m) => m.answerId)
      .map((m) => {
        const q = questions.find((x) => x.id === m.questionId)!;
        const max = q.marks ?? 2;
        const score = max; // demo mode grades everything full marks except intentionally unanswered
        return {
          questionId: q.id,
          maxMarks: max,
          score,
          percentage: 100,
          feedback: `[Demo feedback] Strong answer for Q${q.number} — clear and complete. (This is placeholder demo text; connect a Gemini API key for real AI feedback.)`,
          gradingConfidence: 0.8,
        };
      });
    return { grading };
  }
}
