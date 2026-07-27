import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Trophy,
  CheckCircle2,
  XCircle,
  MinusCircle,
  Target,
  Timer,
  Eye,
  RotateCcw,
} from "lucide-react";
import type { ExamData, ExamResult } from "@/lib/exam/types";

interface ResultSummaryProps {
  exam: ExamData;
  result: ExamResult;
  onEnterReview: () => void;
  onRestart: () => void;
}

function formatDuration(totalSeconds: number): string {
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return `${m}m ${s}s`;
}

export function ResultSummary({ exam, result, onEnterReview, onRestart }: ResultSummaryProps) {
  const scorePercent = result.maxMarks > 0 ? (result.totalMarks / result.maxMarks) * 100 : 0;

  return (
    <div className="min-h-screen bg-background p-4 sm:p-8">
      <div className="max-w-5xl mx-auto space-y-6">
        <div className="text-center space-y-2">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-primary/15 border border-primary/30">
            <Trophy className="w-7 h-7 text-primary" />
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-foreground">Exam Submitted</h1>
          <p className="text-muted-foreground">{exam.exam.examTitle}</p>
        </div>

        <Card className="border-border/80">
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Overall Score</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-end justify-between">
              <div>
                <p
                  className="text-4xl sm:text-5xl font-bold text-foreground tabular-nums"
                  data-testid="text-total-score"
                >
                  {result.totalMarks}
                  <span className="text-lg text-muted-foreground font-normal"> / {result.maxMarks}</span>
                </p>
                <p className="text-sm text-muted-foreground mt-1">
                  {scorePercent.toFixed(1)}% of maximum marks
                </p>
              </div>
              <Badge variant="secondary" className="text-sm">
                {result.accuracy.toFixed(1)}% Accuracy
              </Badge>
            </div>
            <Progress value={Math.max(0, Math.min(100, scorePercent))} className="h-2.5" />
          </CardContent>
        </Card>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <MetricCard
            icon={<CheckCircle2 className="w-4 h-4 text-[hsl(var(--success))]" />}
            label="Correct"
            value={result.correctCount}
            testId="metric-correct"
          />
          <MetricCard
            icon={<XCircle className="w-4 h-4 text-destructive" />}
            label="Incorrect"
            value={result.incorrectCount}
            testId="metric-incorrect"
          />
          <MetricCard
            icon={<MinusCircle className="w-4 h-4 text-muted-foreground" />}
            label="Unattempted"
            value={result.unattemptedCount}
            testId="metric-unattempted"
          />
          <MetricCard
            icon={<Timer className="w-4 h-4 text-primary" />}
            label="Time Taken"
            value={formatDuration(result.timeTakenSeconds)}
            testId="metric-time-taken"
          />
        </div>

        <Card className="border-border/80">
          <CardHeader className="pb-2">
            <CardTitle className="text-base flex items-center gap-2">
              <Target className="w-4 h-4" />
              Section-wise Breakdown
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-muted-foreground border-b border-border">
                    <th className="py-2 pr-4 font-medium">Section</th>
                    <th className="py-2 pr-4 font-medium">Correct</th>
                    <th className="py-2 pr-4 font-medium">Incorrect</th>
                    <th className="py-2 pr-4 font-medium">Unattempted</th>
                    <th className="py-2 pr-4 font-medium">Marks</th>
                  </tr>
                </thead>
                <tbody>
                  {result.sections.map((s) => (
                    <tr key={s.section} className="border-b border-border/60 last:border-0">
                      <td className="py-2 pr-4 font-medium text-foreground">{s.section}</td>
                      <td className="py-2 pr-4 text-[hsl(var(--success))]">{s.correct}</td>
                      <td className="py-2 pr-4 text-destructive">{s.incorrect}</td>
                      <td className="py-2 pr-4 text-muted-foreground">{s.unattempted}</td>
                      <td className="py-2 pr-4 font-semibold text-foreground">
                        {s.marks} / {s.total * exam.exam.markingScheme.correct}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>

        <div className="flex flex-col sm:flex-row justify-center gap-3">
          <Button size="lg" onClick={onEnterReview} data-testid="button-enter-review">
            <Eye className="w-4 h-4" />
            Review Answers & Explanations
          </Button>
          <Button size="lg" variant="outline" onClick={onRestart} data-testid="button-restart-exam">
            <RotateCcw className="w-4 h-4" />
            Load a Different Exam
          </Button>
        </div>
      </div>
    </div>
  );
}

function MetricCard({
  icon,
  label,
  value,
  testId,
}: {
  icon: React.ReactNode;
  label: string;
  value: number | string;
  testId: string;
}) {
  return (
    <Card className="border-border/80">
      <CardContent className="p-4">
        <div className="flex items-center gap-1.5 text-muted-foreground text-xs mb-1">
          {icon}
          {label}
        </div>
        <p className="text-xl font-bold text-foreground tabular-nums" data-testid={testId}>
          {value}
        </p>
      </CardContent>
    </Card>
  );
}
