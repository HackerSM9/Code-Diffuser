import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { AlertTriangle } from "lucide-react";
import type { QuestionStatus } from "@/lib/exam/types";

interface SubmitConfirmDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  statusCounts: Record<QuestionStatus, number>;
  onConfirm: () => void;
}

const STATUS_ORDER: { key: QuestionStatus; label: string }[] = [
  { key: "answered", label: "Answered" },
  { key: "answered_marked", label: "Answered & Marked for Review" },
  { key: "marked", label: "Marked for Review (not answered)" },
  { key: "visited", label: "Not Answered" },
  { key: "not_visited", label: "Not Visited" },
];

export function SubmitConfirmDialog({
  open,
  onOpenChange,
  statusCounts,
  onConfirm,
}: SubmitConfirmDialogProps) {
  const notAnswered = statusCounts.not_visited + statusCounts.visited + statusCounts.marked;

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent data-testid="dialog-submit-confirm">
        <AlertDialogHeader>
          <AlertDialogTitle className="flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-[hsl(var(--warning))]" />
            Submit Exam?
          </AlertDialogTitle>
          <AlertDialogDescription asChild>
            <div className="space-y-3 text-sm">
              <p>
                Once submitted, you will not be able to change any responses. Please review your
                answer summary below.
              </p>
              <div className="grid grid-cols-2 gap-x-4 gap-y-1.5 rounded-md border border-border p-3 bg-secondary/30">
                {STATUS_ORDER.map(({ key, label }) => (
                  <div key={key} className="flex justify-between text-xs">
                    <span className="text-muted-foreground">{label}</span>
                    <span className="font-semibold text-foreground">{statusCounts[key]}</span>
                  </div>
                ))}
              </div>
              {notAnswered > 0 && (
                <p className="text-xs text-[hsl(var(--warning))]">
                  You have {notAnswered} unanswered / not fully reviewed question(s).
                </p>
              )}
            </div>
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel data-testid="button-cancel-submit">
            Cancel, Go Back
          </AlertDialogCancel>
          <AlertDialogAction
            onClick={onConfirm}
            className="bg-destructive text-destructive-foreground border border-destructive-border"
            data-testid="button-confirm-submit"
          >
            Yes, Submit Exam
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
