import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight, Flag, RotateCcw, Save } from "lucide-react";
import { cn } from "@/lib/utils";

interface NavigationControlsProps {
  currentIndex: number;
  totalQuestions: number;
  isMarked: boolean;
  hasAnswer: boolean;
  onPrev: () => void;
  onNext: () => void;
  onMarkForReview: () => void;
  onClearResponse: () => void;
  onSaveAndNext: () => void;
  onSubmit: () => void;
}

export function NavigationControls({
  currentIndex,
  totalQuestions,
  isMarked,
  hasAnswer,
  onPrev,
  onNext,
  onMarkForReview,
  onClearResponse,
  onSaveAndNext,
  onSubmit,
}: NavigationControlsProps) {
  return (
    <div className="border-t border-border bg-card px-3 sm:px-5 py-3 space-y-2.5">
      <div className="flex flex-wrap gap-2">
        <Button
          variant={isMarked ? "default" : "outline"}
          size="sm"
          onClick={onMarkForReview}
          className={cn(isMarked && "bg-purple-600 hover:bg-purple-600 text-white border-purple-500")}
          data-testid="button-mark-for-review"
        >
          <Flag className="w-4 h-4" />
          {isMarked ? "Marked" : "Mark for Review & Next"}
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={onClearResponse}
          disabled={!hasAnswer}
          data-testid="button-clear-response"
        >
          <RotateCcw className="w-4 h-4" />
          Clear Response
        </Button>
      </div>

      <div className="flex items-center justify-between gap-2">
        <div className="flex gap-2">
          <Button
            variant="secondary"
            onClick={onPrev}
            disabled={currentIndex === 0}
            data-testid="button-previous"
          >
            <ChevronLeft className="w-4 h-4" />
            Previous
          </Button>
          <Button
            variant="secondary"
            onClick={onNext}
            disabled={currentIndex === totalQuestions - 1}
            data-testid="button-next"
          >
            Next
            <ChevronRight className="w-4 h-4" />
          </Button>
        </div>

        <div className="flex gap-2">
          <Button onClick={onSaveAndNext} data-testid="button-save-and-next">
            <Save className="w-4 h-4" />
            Save &amp; Next
          </Button>
          <Button
            variant="destructive"
            onClick={onSubmit}
            data-testid="button-submit-exam"
          >
            Submit Exam
          </Button>
        </div>
      </div>
    </div>
  );
}
