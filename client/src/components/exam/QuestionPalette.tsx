import { useMemo } from "react";
import { cn } from "@/lib/utils";
import type { ExamData, QuestionStatus, SectionName } from "@/lib/exam/types";
import { ScrollArea } from "@/components/ui/scroll-area";

interface QuestionPaletteProps {
  exam: ExamData;
  currentIndex: number;
  statusOf: (questionId: string) => QuestionStatus;
  onNavigate: (index: number) => void;
}

const STATUS_STYLES: Record<QuestionStatus, string> = {
  not_visited: "bg-secondary text-muted-foreground border border-border",
  visited: "bg-destructive/80 text-white border border-destructive",
  answered: "bg-[hsl(var(--success))] text-[hsl(222_47%_11%)] border border-[hsl(var(--success))]",
  marked: "bg-purple-600 text-white border border-purple-500",
  answered_marked:
    "bg-purple-600 text-white border border-purple-500 ring-2 ring-offset-2 ring-offset-card ring-[hsl(var(--success))]",
};

const STATUS_LABELS: { status: QuestionStatus; label: string }[] = [
  { status: "not_visited", label: "Not Visited" },
  { status: "visited", label: "Not Answered" },
  { status: "answered", label: "Answered" },
  { status: "marked", label: "Marked for Review" },
  { status: "answered_marked", label: "Answered & Marked" },
];

export function QuestionPalette({ exam, currentIndex, statusOf, onNavigate }: QuestionPaletteProps) {
  const sections = useMemo(() => {
    const map = new Map<SectionName, { question: (typeof exam.questions)[number]; index: number }[]>();
    exam.exam.sectionOrder.forEach((s) => map.set(s, []));
    exam.questions.forEach((q, index) => {
      if (!map.has(q.section)) map.set(q.section, []);
      map.get(q.section)!.push({ question: q, index });
    });
    return map;
  }, [exam]);

  return (
    <div className="flex flex-col h-full bg-card border border-card-border rounded-lg overflow-hidden">
      <div className="px-4 py-3 border-b border-border">
        <h3 className="text-sm font-semibold text-foreground">Question Palette</h3>
      </div>

      <ScrollArea className="flex-1 min-h-0">
        <div className="p-4 space-y-5">
          {Array.from(sections.entries()).map(([section, items]) => (
            <div key={section} data-testid={`palette-section-${section}`}>
              <div className="text-xs font-semibold tracking-wide text-muted-foreground uppercase mb-2">
                {section}
              </div>
              <div className="grid grid-cols-5 gap-2">
                {items.map(({ question, index }) => {
                  const status = statusOf(question.questionId);
                  const isCurrent = index === currentIndex;
                  return (
                    <button
                      key={question.questionId}
                      onClick={() => onNavigate(index)}
                      className={cn(
                        "relative h-9 w-9 rounded-md text-xs font-bold flex items-center justify-center transition-transform hover-elevate",
                        STATUS_STYLES[status],
                        isCurrent && "ring-2 ring-primary ring-offset-2 ring-offset-card scale-105"
                      )}
                      data-testid={`button-palette-${question.questionId}`}
                      aria-label={`Question ${question.questionNumber}, status ${status}`}
                      aria-current={isCurrent}
                    >
                      {question.questionNumber}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </ScrollArea>

      <div className="border-t border-border p-3 space-y-1.5">
        {STATUS_LABELS.map(({ status, label }) => (
          <div key={status} className="flex items-center gap-2 text-[11px] text-muted-foreground">
            <span className={cn("h-3.5 w-3.5 rounded-sm shrink-0", STATUS_STYLES[status])} />
            {label}
          </div>
        ))}
      </div>
    </div>
  );
}
