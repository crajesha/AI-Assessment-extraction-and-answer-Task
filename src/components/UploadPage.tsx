"use client";

import { ArrowRight } from "lucide-react";
import { FileUploadCard } from "./FileUploadCard";
import { TeacherIllustration } from "./TeacherIllustration";
import { useAppStore } from "@/lib/store";
import { runPipelineRequest } from "@/lib/pipelineClient";
const MAX_SIZE_MB = 10;

export function UploadPage() {
  const {
    questionPaperFile,
    answerSheetFile,
    setQuestionPaperFile,
    setAnswerSheetFile,
    startProcessing,
    updateStage,
    setResult,
    setError,
    error,
  } = useAppStore();

  const bothUploaded = !!questionPaperFile && !!answerSheetFile;

  const handleStart = () => {
    if (!bothUploaded) return;
    startProcessing();
    runPipelineRequest(questionPaperFile!, answerSheetFile!, {
      onProgress: (stageKey, status, detail) => updateStage(stageKey, status, detail),
      onComplete: (result) => setResult(result),
      onError: (message) => setError(message),
    });
  };

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-1 flex-col items-center px-5 py-10 lg:max-w-3xl lg:py-16">
      <div className="mb-6 flex flex-col items-center text-center lg:mb-8">
        <h1 className="text-2xl font-bold leading-tight text-foreground lg:text-4xl">
          Upload{" "}
          <span className="rounded-md bg-veda-orange-soft px-1.5 text-veda-orange">Question Paper &amp; Answer Sheets</span>
        </h1>
        <p className="mt-2 text-sm text-veda-muted lg:text-base">Upload both files to get started</p>
      </div>

      <TeacherIllustration size={96} />

      <div className="mt-8 grid w-full grid-cols-1 gap-4 lg:grid-cols-2">
        <FileUploadCard
          label="Upload"
          accentLabel="Question Paper"
          maxSizeMb={MAX_SIZE_MB}
          file={questionPaperFile}
          onChange={setQuestionPaperFile}
        />
        <FileUploadCard
          label="Upload"
          accentLabel="Answer Sheet"
          maxSizeMb={MAX_SIZE_MB}
          file={answerSheetFile}
          onChange={setAnswerSheetFile}
        />
      </div>

      {error && (
        <div className="mt-4 w-full rounded-xl border border-veda-red-bg bg-veda-red-bg px-4 py-3 text-sm font-medium text-veda-red">
          {error}
        </div>
      )}

      <button
        type="button"
        disabled={!bothUploaded}
        onClick={handleStart}
        className="focus-ring mt-8 flex items-center gap-2 rounded-full bg-veda-charcoal px-6 py-3 text-sm font-semibold text-white transition disabled:cursor-not-allowed disabled:opacity-35"
      >
        Start Mapping
        <ArrowRight className="h-4 w-4" />
      </button>
      <p className="mt-3 text-center text-xs text-veda-muted">
        Once both files are uploaded, you&apos;ll be able to map answers with questions
      </p>
    </div>
  );
}
