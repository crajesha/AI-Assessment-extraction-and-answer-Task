import "server-only";
import { getAIProvider } from "../ai";
import { rasterizeDocument } from "../pdf/rasterize";
import { ExtractionResult, QuestionRecord } from "../types";
import { assignStableIds, sortQuestionsByPrintedOrder } from "./questionOrder";
import { heuristicMap, reconcileMappings } from "./mapping";

export type ProgressFn = (stageKey: string, status: "active" | "done" | "error", detail?: string) => void;

export async function runExtractionPipeline(
  questionPaperFile: File,
  answerSheetFile: File,
  onProgress: ProgressFn
): Promise<ExtractionResult> {
  const provider = getAIProvider();

  onProgress("uploading", "active");
  onProgress("uploading", "done");

  onProgress("reading-question-paper", "active");
  const questionDoc = await rasterizeDocument(questionPaperFile);
  onProgress("reading-question-paper", "done", `${questionDoc.pages.length} page(s)`);

  onProgress("extracting-questions", "active");
  const qResult = await provider.extractQuestions({ pages: questionDoc.pages });
  let questions: QuestionRecord[] = assignStableIds(
    qResult.questions.map((q, i) => ({ ...q, order: q.order ?? i + 1 }))
  );
  questions = sortQuestionsByPrintedOrder(questions);
  if (questions.length === 0) {
    onProgress("extracting-questions", "error", "No questions detected in the question paper.");
    throw new PipelineError("No questions could be detected in the question paper. Please upload a clearer document.");
  }
  onProgress("extracting-questions", "done", `${questions.length} question(s) found`);

  onProgress("reading-answer-sheet", "active");
  const answerDoc = await rasterizeDocument(answerSheetFile);
  onProgress("reading-answer-sheet", "done", `${answerDoc.pages.length} page(s)`);

  onProgress("detecting-regions", "active");
  const aResult = await provider.extractAnswers({ pages: answerDoc.pages, questions });
  onProgress("detecting-regions", "done", `${aResult.answers.length} answer region(s) found`);

  onProgress("mapping-answers", "active");
  const aiMapping = await provider.mapAnswers({ questions, answers: aResult.answers });
  const fallbackMapping = heuristicMap(questions, aResult.answers);
  const mappings = reconcileMappings(questions, aiMapping.mappings, fallbackMapping);
  onProgress("mapping-answers", "done");

  onProgress("grading", "active");
  let grading: ExtractionResult["grading"] = [];
  try {
    const gResult = await provider.gradeAnswers({ questions, answers: aResult.answers, mappings });
    grading = gResult.grading;
  } catch {
    // Grading is optional per the assignment spec — degrade gracefully rather than failing the whole pipeline.
  }
  onProgress("grading", "done");

  onProgress("finalizing", "active");
  const result: ExtractionResult = {
    questions,
    answers: aResult.answers,
    unmatchedAnswers: aResult.unmatchedAnswers,
    mappings,
    grading,
    answerSheetPages: answerDoc.pageMeta,
    meta: {
      provider: provider.id,
      generatedAt: new Date().toISOString(),
      questionPaperFileName: questionPaperFile.name,
      answerSheetFileName: answerSheetFile.name,
    },
  };
  onProgress("finalizing", "done");
  return result;
}

export class PipelineError extends Error {}
