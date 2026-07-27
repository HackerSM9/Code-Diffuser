import { useMemo } from "react";
import { Clock } from "lucide-react";
import { cn } from "@/lib/utils";

interface ExamTimerProps {
  remainingSeconds: number;
  durationMinutes: number;
}

function formatTime(totalSeconds: number): string {
  const h = Math.floor(totalSeconds / 3600);
  const m = Math.floor((totalSeconds % 3600) / 60);
  const s = totalSeconds % 60;
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${pad(h)}:${pad(m)}:${pad(s)}`;
}

export function ExamTimer({ remainingSeconds, durationMinutes }: ExamTimerProps) {
  const totalSeconds = durationMinutes * 60;
  const fractionLeft = totalSeconds > 0 ? remainingSeconds / totalSeconds : 0;

  const urgency = useMemo<"normal" | "warning" | "critical">(() => {
    if (fractionLeft <= 0.05 || remainingSeconds <= 5 * 60) return "critical";
    if (fractionLeft <= 0.2 || remainingSeconds <= 15 * 60) return "warning";
    return "normal";
  }, [fractionLeft, remainingSeconds]);

  return (
    <div
      className={cn(
        "flex items-center gap-2 rounded-md border px-3 py-1.5 font-mono text-sm sm:text-base font-semibold tabular-nums transition-colors",
        urgency === "normal" && "border-border bg-secondary/50 text-foreground",
        urgency === "warning" &&
          "border-[hsl(var(--warning))]/40 bg-[hsl(var(--warning))]/10 text-[hsl(var(--warning))]",
        urgency === "critical" &&
          "border-destructive/50 bg-destructive/10 text-destructive animate-pulse"
      )}
      data-testid="text-exam-timer"
      role="timer"
      aria-live="polite"
    >
      <Clock className="w-4 h-4 shrink-0" />
      <span>{formatTime(Math.max(0, remainingSeconds))}</span>
      <span className="hidden sm:inline text-xs font-normal text-muted-foreground">
        Time Left
      </span>
    </div>
  );
}
