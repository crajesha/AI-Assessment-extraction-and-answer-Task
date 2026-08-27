"use client";

import { useAppStore } from "@/lib/store";
import { Header } from "@/components/Header";
import { Sidebar } from "@/components/Sidebar";
import { UploadPage } from "@/components/UploadPage";
import { ProcessingScreen } from "@/components/ProcessingScreen";
import { ResultsView } from "@/components/ResultsView";

export default function Home() {
  const phase = useAppStore((s) => s.phase);

  if (phase === "results") {
    return <ResultsView />;
  }

  return (
    <div className="flex h-dvh w-full">
      <Sidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <Header title="Exams" />
        <main className="flex min-h-0 flex-1 flex-col overflow-y-auto bg-veda-page-bg">
          {phase === "upload" && <UploadPage />}
          {phase === "processing" && <ProcessingScreen />}
        </main>
      </div>
    </div>
  );
}
