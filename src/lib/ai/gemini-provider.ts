import { GoogleGenAI, Type } from "@google/genai";
import {
  AIProvider,
  AnswerExtractionInput,
  AnswerExtractionOutput,
  GradingInput,
  GradingOutput,
  MappingInput,
  MappingOutput,
  PageImage,
  QuestionExtractionInput,
  QuestionExtractionOutput,
} from "./provider";
import { AnswerRecord, MappingRecord, QuestionRecord, UnmatchedAnswer } from "../types";

const MODEL_NAME = process.env.GEMINI_MODEL || "gemini-2.5-flash";

function client() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) throw new Error("GEMINI_API_KEY is not configured on the server.");
  return new GoogleGenAI({ apiKey });
}

function toParts(pages: PageImage[]) {
  return pages.flatMap((p) => [
    { text: `--- Page ${p.page} (width=${p.width}px, height=${p.height}px) ---` },
    { inlineData: { data: p.base64, mimeType: p.mimeType } },
  ]);
}

async function generateJSON(prompt: string, pages: PageImage[], schema: unknown) {
  const ai = client();
  let response;
  try {
    response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: [{ role: "user", parts: [{ text: prompt }, ...toParts(pages)] }],
      config: {
        responseMimeType: "application/json",
        responseSchema: schema as never,
        temperature: 0.2,
      },
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    throw new Error(`Gemini API request failed (model "${MODEL_NAME}"): ${msg}`);
  }

  const text = response.text;
  if (!text) {
    throw new Error("Gemini returned an empty response (the request may have been blocked by safety filters).");
  }
  try {
    return JSON.parse(text);
  } catch (err) {
    throw new Error(`Gemini returned malformed JSON: ${(err as Error).message}`);
  }
}

const questionSchema = {
  type: Type.OBJECT,
  properties: {
    questions: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          number: { type: Type.STRING },
          text: { type: Type.STRING },
          marks: { type: Type.NUMBER },
          section: { type: Type.STRING },
          subPart: { type: Type.STRING },
          order: { type: Type.NUMBER },
        },
        required: ["number", "text", "order"],
      },
    },
  },
  required: ["questions"],
};

const answerSchema = {
  type: Type.OBJECT,
  properties: {
    answers: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          detectedQuestionNumber: { type: Type.STRING },
          text: { type: Type.STRING },
          confidence: { type: Type.NUMBER },
          regions: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                page: { type: Type.NUMBER },
                x: { type: Type.NUMBER },
                y: { type: Type.NUMBER },
                width: { type: Type.NUMBER },
                height: { type: Type.NUMBER },
              },
              required: ["page", "x", "y", "width", "height"],
            },
          },
        },
        required: ["text", "regions", "confidence"],
      },
    },
    unmatchedAnswers: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          text: { type: Type.STRING },
          page: { type: Type.NUMBER },
          reason: { type: Type.STRING },
          regions: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                page: { type: Type.NUMBER },
                x: { type: Type.NUMBER },
                y: { type: Type.NUMBER },
                width: { type: Type.NUMBER },
                height: { type: Type.NUMBER },
              },
              required: ["page", "x", "y", "width", "height"],
            },
          },
        },
        required: ["text", "page", "reason"],
      },
    },
  },
  required: ["answers"],
};

const mappingSchema = {
  type: Type.OBJECT,
  properties: {
    mappings: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          questionId: { type: Type.STRING },
          answerId: { type: Type.STRING },
          confidence: { type: Type.NUMBER },
          method: { type: Type.STRING },
        },
        required: ["questionId", "confidence"],
      },
    },
  },
  required: ["mappings"],
};

const gradingSchema = {
  type: Type.OBJECT,
  properties: {
    grading: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          questionId: { type: Type.STRING },
          maxMarks: { type: Type.NUMBER },
          score: { type: Type.NUMBER },
          feedback: { type: Type.STRING },
          gradingConfidence: { type: Type.NUMBER },
        },
        required: ["questionId", "maxMarks", "score", "feedback", "gradingConfidence"],
      },
    },
  },
  required: ["grading"],
};

export class GeminiProvider implements AIProvider {
  readonly id = "gemini" as const;

  async extractQuestions({ pages }: QuestionExtractionInput): Promise<QuestionExtractionOutput> {
    const prompt = `You are extracting every question from a question paper for a grading application.
Rules:
- Extract EVERY question in the exact order printed, preserving original numbering exactly (e.g. "11(a)", "11(b)", "12").
- Treat labelled sub-parts (a), (b), (c) as SEPARATE question entries. Never merge "11(a)" and "11(b)" into one.
- "order" must be a monotonically increasing sort key reflecting printed order (use e.g. 11.1, 11.2 for sub-parts if needed).
- Include marks and section only if explicitly stated on the page; omit otherwise.
- Do not invent questions that are not present on the page.
Return ONLY the structured JSON described by the schema.`;
    const data = await generateJSON(prompt, pages, questionSchema);
    const questions: QuestionRecord[] = (data.questions || []).map(
      (q: { number: string; text: string; marks?: number; section?: string; subPart?: string; order?: number }, i: number) => ({
        id: `q_${slug(q.number)}_${i}`,
        number: q.number,
        text: q.text,
        marks: q.marks,
        section: q.section,
        subPart: q.subPart,
        order: q.order ?? i + 1,
      })
    );
    return { questions };
  }

  async extractAnswers({ pages, questions }: AnswerExtractionInput): Promise<AnswerExtractionOutput> {
    const questionList = questions.map((q) => `${q.number}: ${q.text}`).join("\n");
    const prompt = `You are extracting handwritten answers from a student's answer sheet for a grading application.
The question paper contained these questions (for reference only, answers may appear in ANY order and may span multiple pages):
${questionList}

Rules:
- Transcribe each distinct answer's handwritten text as accurately as possible.
- If the student explicitly labelled the answer with a question number (e.g. "Q2", "2.", "11(a)"), capture it verbatim in detectedQuestionNumber.
- For EVERY region, report normalized coordinates in the 0.0-1.0 range relative to that page's width/height (x,y = top-left corner, width/height = box size), and the 1-indexed page number.
- If a single answer's handwriting continues across multiple pages, include ALL of its regions (one per page) inside the SAME answer's "regions" array, in reading order.
- If content is present that cannot be confidently tied to a question label (e.g. rough work, unlabeled diagram, illegible fragment), put it in unmatchedAnswers instead of answers, along with a short reason.
- Set confidence (0-1) based on how legible/certain the transcription is.
Return ONLY the structured JSON described by the schema.`;
    const data = await generateJSON(prompt, pages, answerSchema);
    const answers: AnswerRecord[] = (data.answers || []).map(
      (
        a: {
          detectedQuestionNumber?: string;
          text: string;
          confidence?: number;
          regions?: { page: number; x: number; y: number; width: number; height: number }[];
        },
        i: number
      ) => ({
        id: `answer_${i}_${Date.now().toString(36)}`,
        detectedQuestionNumber: a.detectedQuestionNumber,
        text: a.text,
        confidence: a.confidence ?? 0.5,
        regions: a.regions || [],
        status: "answered" as const,
      })
    );
    const unmatchedAnswers: UnmatchedAnswer[] = (data.unmatchedAnswers || []).map(
      (
        u: { text: string; page: number; reason: string; regions?: { page: number; x: number; y: number; width: number; height: number }[] },
        i: number
      ) => ({
        id: `unmatched_${i}_${Date.now().toString(36)}`,
        text: u.text,
        page: u.page,
        reason: u.reason,
        regions: u.regions || [{ page: u.page, x: 0.05, y: 0.05, width: 0.9, height: 0.1 }],
      })
    );
    return { answers, unmatchedAnswers };
  }

  async mapAnswers({ questions, answers }: MappingInput): Promise<MappingOutput> {
    const prompt = `Map each question to the best-matching answer using explicit labels first, then layout/semantic similarity.
Questions (JSON): ${JSON.stringify(questions.map((q) => ({ id: q.id, number: q.number, text: q.text })))}
Answers (JSON): ${JSON.stringify(
      answers.map((a) => ({ id: a.id, detectedQuestionNumber: a.detectedQuestionNumber, text: a.text }))
    )}

Rules:
- Every question must appear exactly once in "mappings". If no answer matches, set answerId to null (omit the field) and confidence to 0, method "none".
- Prefer explicit label matches (method "explicit-label") when detectedQuestionNumber corresponds to a question's number.
- Otherwise use semantic similarity between the answer text and the question text (method "semantic").
- Each answer should be used by at most one question.
- confidence must reflect genuine certainty: 0.85+ only for very clear matches, 0.6-0.84 for plausible-but-uncertain matches, below 0.6 for weak guesses.
Return ONLY the structured JSON described by the schema.`;
    const data = await generateJSON(prompt, [], mappingSchema);
    const mappings: MappingRecord[] = (data.mappings || []).map(
      (m: { questionId: string; answerId?: string; confidence: number; method?: string }) => ({
        questionId: m.questionId,
        answerId: m.answerId || null,
        confidence: m.confidence,
        method: (m.method as MappingRecord["method"]) || (m.answerId ? "semantic" : "none"),
      })
    );
    return { mappings };
  }

  async gradeAnswers({ questions, answers, mappings }: GradingInput): Promise<GradingOutput> {
    const items = mappings
      .filter((m) => m.answerId)
      .map((m) => {
        const q = questions.find((x) => x.id === m.questionId);
        const a = answers.find((x) => x.id === m.answerId);
        return { questionId: m.questionId, number: q?.number, questionText: q?.text, maxMarks: q?.marks ?? 2, answerText: a?.text };
      });
    if (items.length === 0) return { grading: [] };
    const prompt = `Grade each student answer against its question. Be a fair, encouraging but honest examiner.
Items (JSON): ${JSON.stringify(items)}

Rules:
- score must be an integer between 0 and maxMarks (inclusive).
- feedback should be 1-3 sentences, specific to what the student wrote, written directly to the student ("You correctly identified..."). Never reuse generic boilerplate across questions.
- gradingConfidence (0-1) should reflect how confident you are in the score given answer legibility/completeness.
Return ONLY the structured JSON described by the schema.`;
    const data = await generateJSON(prompt, [], gradingSchema);
    const grading = (data.grading || []).map(
      (g: { questionId: string; maxMarks: number; score: number; feedback: string; gradingConfidence: number }) => ({
        questionId: g.questionId,
        maxMarks: g.maxMarks,
        score: g.score,
        percentage: g.maxMarks > 0 ? Math.round((g.score / g.maxMarks) * 100) : 0,
        feedback: g.feedback,
        gradingConfidence: g.gradingConfidence,
      })
    );
    return { grading };
  }
}

function slug(s: string): string {
  return s.replace(/[^a-z0-9]+/gi, "_").toLowerCase();
}
