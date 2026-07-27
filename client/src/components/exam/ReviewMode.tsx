import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ChevronLeft, ChevronRight, ArrowLeft } from "lucide-react";
import { QuestionCard } from "./QuestionCard";
import { QuestionPalette } from "./QuestionPalette";
import type { ExamData, ExamSessionState, QuestionStatus } from "@/lib/exam/types";

interface ReviewModeProps {
  exam: ExamData;
  session: ExamSessionState;
  onBackToResults: () => void;
}

export function ReviewMode({ exam, session, onBackToResults }: ReviewModeProps) {
  const [index, setIndex] = useState(0);
  const question = exam.questions[index];
  const answer = session.responses[question.questionId]?.answer ?? null;

  const statusOf = (questionId: string): QuestionStatus =>
    session.responses[questionId]?.status ?? "not_visited";

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <header className="sticky top-0 z-40 border-b border-border bg-card px-3 sm:px-5 py-2.5 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="sm" onClick={onBackToResults} data-testid="button-back-to-results">
            <ArrowLeft className="w-4 h-4" />
            Back to Results
          </Button>
          <span className="text-sm font-semibold text-foreground hidden sm:inline">
            Review Mode — {exam.exam.examTitle}
          </span>
        </div>
        <span className="text-xs text-muted-foreground">
          Question {index + 1} of {exam.questions.length}
        </span>
      </header>

      <div className="flex-1 grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-4 p-3 sm:p-5 min-h-0">
        <Card className="border-border/80 flex flex-col min-h-0">
          <CardContent className="p-5 sm:p-6 flex-1 overflow-y-auto">
            <QuestionCard question={question} answer={answer} onChange={() => {}} reviewMode disabled />
          </CardContent>
          <div className="border-t border-border p-3 flex justify-between">
            <Button
              variant="secondary"
              onClick={() => setIndex((i) => Math.max(0, i - 1))}
              disabled={index === 0}
              data-testid="button-review-previous"
            >
              <ChevronLeft className="w-4 h-4" />
              Previous
            </Button>
            <Button
              variant="secondary"
              onClick={() => setIndex((i) => Math.min(exam.questions.length - 1, i + 1))}
              disabled={index === exam.questions.length - 1}
              data-testid="button-review-next"
            >
              Next
              <ChevronRight className="w-4 h-4" />
            </Button>
          </div>
        </Card>

        <div className="hidden lg:block min-h-0">
          <QuestionPalette exam={exam} currentIndex={index} statusOf={statusOf} onNavigate={setIndex} />
        </div>
      </div>
    </div>
  );
}
