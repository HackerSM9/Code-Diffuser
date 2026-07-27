import { useEffect, useMemo, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Menu } from "lucide-react";
import { ExamHeader } from "./ExamHeader";
import { QuestionCard } from "./QuestionCard";
import { QuestionPalette } from "./QuestionPalette";
import { NavigationControls } from "./NavigationControls";
import { SubmitConfirmDialog } from "./SubmitConfirmDialog";
import { useExamSession } from "@/hooks/useExamSession";
import type { ExamData, QuestionStatus } from "@/lib/exam/types";

interface ExamRunnerProps {
  exam: ExamData;
  onSubmit: (session: ReturnType<typeof useExamSession>["session"]) => void;
}

export function ExamRunner({ exam, onSubmit }: ExamRunnerProps) {
  const {
    session,
    currentQuestionId,
    currentIndex,
    goTo,
    goPrev,
    goNext,
    setAnswer,
    clearResponse,
    toggleMarkForReview,
    saveAndNext,
    markAndNext,
    submit,
    statusOf,
    answerOf,
  } = useExamSession(exam);

  const [confirmOpen, setConfirmOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);

  const question = exam.questions[currentIndex];
  const answer = answerOf(currentQuestionId);
  const status = statusOf(currentQuestionId);
  const isMarked = status === "marked" || status === "answered_marked";
  const hasAnswer =
    answer !== null &&
    answer !== undefined &&
    !(Array.isArray(answer) && answer.length === 0) &&
    !(typeof answer === "string" && answer.trim() === "");

  const statusCounts = useMemo(() => {
    const counts: Record<QuestionStatus, number> = {
      not_visited: 0,
      visited: 0,
      answered: 0,
      marked: 0,
      answered_marked: 0,
    };
    exam.questions.forEach((q) => {
      const s = statusOf(q.questionId);
      counts[s] += 1;
    });
    return counts;
  }, [exam.questions, statusOf, session.responses]);

  const handleFinalSubmit = () => {
    submit();
    setConfirmOpen(false);
  };

  // Notify the parent once submission has actually taken effect (either via
  // the confirm dialog or timer auto-submit), rather than during render.
  useEffect(() => {
    if (session.submitted) {
      onSubmit(session);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session.submitted]);

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <ExamHeader exam={exam} remainingSeconds={session.remainingSeconds} />

      <div className="flex items-center justify-between px-3 sm:px-5 py-2 border-b border-border bg-card/50 lg:hidden">
        <span className="text-xs text-muted-foreground">
          Question {currentIndex + 1} of {exam.questions.length}
        </span>
        <Button variant="outline" size="sm" onClick={() => setPaletteOpen((v) => !v)} data-testid="button-toggle-palette">
          <Menu className="w-4 h-4" />
          Palette
        </Button>
      </div>

      <div className="flex-1 grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-4 p-3 sm:p-5 min-h-0">
        <Card className="border-border/80 flex flex-col min-h-0">
          <div className="px-4 sm:px-5 py-2 border-b border-border flex items-center justify-between">
            <span className="text-xs text-muted-foreground">
              Question {currentIndex + 1} of {exam.questions.length}
            </span>
            <span className="text-xs text-muted-foreground">{question.section}</span>
          </div>
          <CardContent className="p-5 sm:p-6 flex-1 overflow-y-auto">
            <QuestionCard
              key={question.questionId}
              question={question}
              answer={answer}
              onChange={(val) => setAnswer(question.questionId, val)}
            />
          </CardContent>
          <NavigationControls
            currentIndex={currentIndex}
            totalQuestions={exam.questions.length}
            isMarked={isMarked}
            hasAnswer={hasAnswer}
            onPrev={goPrev}
            onNext={goNext}
            onMarkForReview={() => markAndNext(question.questionId, answer)}
            onClearResponse={() => clearResponse(question.questionId)}
            onSaveAndNext={() => saveAndNext(question.questionId, answer)}
            onSubmit={() => setConfirmOpen(true)}
          />
        </Card>

        <div className={`min-h-0 ${paletteOpen ? "block" : "hidden"} lg:block`}>
          <QuestionPalette exam={exam} currentIndex={currentIndex} statusOf={statusOf} onNavigate={goTo} />
        </div>
      </div>

      <SubmitConfirmDialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        statusCounts={statusCounts}
        onConfirm={handleFinalSubmit}
      />
    </div>
  );
}
