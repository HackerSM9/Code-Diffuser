import { Clock, GraduationCap } from "lucide-react";
import { ExamTimer } from "./ExamTimer";
import type { ExamData } from "@/lib/exam/types";

interface ExamHeaderProps {
  exam: ExamData;
  remainingSeconds: number;
  candidateLabel?: string;
}

export function ExamHeader({ exam, remainingSeconds, candidateLabel }: ExamHeaderProps) {
  return (
    <header className="sticky top-0 z-40 border-b border-border bg-card">
      <div className="px-3 sm:px-5 py-2.5 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-9 h-9 rounded-md bg-primary/15 border border-primary/30 flex items-center justify-center shrink-0">
            <GraduationCap className="w-5 h-5 text-primary" />
          </div>
          <div className="min-w-0">
            <h1
              className="text-sm sm:text-base font-semibold text-foreground truncate"
              data-testid="text-exam-title"
            >
              {exam.exam.examTitle}
            </h1>
            <p className="text-[11px] text-muted-foreground truncate">
              {exam.exam.examPattern.replace(/_/g, " ")} &middot; ID: {exam.exam.examId}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          {candidateLabel && (
            <div className="hidden md:block text-right">
              <p className="text-xs text-muted-foreground">Candidate</p>
              <p className="text-sm font-medium text-foreground">{candidateLabel}</p>
            </div>
          )}
          <ExamTimer remainingSeconds={remainingSeconds} durationMinutes={exam.exam.durationMinutes} />
        </div>
      </div>
    </header>
  );
}
