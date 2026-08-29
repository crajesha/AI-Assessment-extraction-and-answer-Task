"use client";

import { LibraryBig, Presentation } from "lucide-react";
import { useAppStore } from "@/lib/store";
import { useAuthStore } from "@/lib/authStore";
import { useNavStore } from "@/lib/navStore";
import { LoginPage } from "@/components/LoginPage";
import { Header } from "@/components/Header";
import { Sidebar } from "@/components/Sidebar";
import { UploadPage } from "@/components/UploadPage";
import { ProcessingScreen } from "@/components/ProcessingScreen";
import { ResultsView } from "@/components/ResultsView";
import { HomeDashboard } from "@/components/HomeDashboard";
import { SectionPlaceholder } from "@/components/SectionPlaceholder";

const SECTION_TITLES: Record<string, string> = {
  home: "Home",
  classroom: "My Classroom",
  assignments: "Assignments",
  exams: "Exams",
  library: "My Library",
};

export default function Home() {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const section = useNavStore((s) => s.section);
  const phase = useAppStore((s) => s.phase);
  const reset = useAppStore((s) => s.reset);

  if (!isAuthenticated) {
    return <LoginPage />;
  }

  const showBack = section === "exams" && phase !== "upload";

  return (
    <div className="flex h-dvh w-full">
      <Sidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <Header title={SECTION_TITLES[section]} showBack={showBack} onBack={reset} />

        {section === "exams" && (
          <main className="flex min-h-0 flex-1 flex-col overflow-y-auto bg-veda-page-bg">
            {phase === "upload" && <UploadPage />}
            {phase === "processing" && <ProcessingScreen />}
            {phase === "results" && <ResultsView />}
          </main>
        )}

        {section === "home" && (
          <main className="flex min-h-0 flex-1 flex-col overflow-y-auto bg-veda-page-bg">
            <HomeDashboard />
          </main>
        )}

        {section === "classroom" && (
          <SectionPlaceholder
            icon={Presentation}
            title="My Classroom"
            description="Class rosters and student progress tracking are coming soon. For now, head to Exams to grade an answer sheet."
          />
        )}

        {section === "assignments" && (
          <SectionPlaceholder
            icon={LibraryBig}
            title="Assignments"
            description="Assignment scheduling isn't part of this build yet. Use Exams to extract and grade a question paper right now."
          />
        )}

        {section === "library" && (
          <SectionPlaceholder
            icon={LibraryBig}
            title="My Library"
            description="Saved question banks and resources are coming soon. Head to Exams to get started with your current documents."
          />
        )}
      </div>
    </div>
  );
}
