import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Clock3, ListChecks, ShieldAlert, GraduationCap } from "lucide-react";
import type { ExamData } from "@/lib/exam/types";

interface ExamInstructionsProps {
  exam: ExamData;
  onStart: () => void;
  onBack: () => void;
}

export function ExamInstructions({ exam, onStart, onBack }: ExamInstructionsProps) {
  const [agreed, setAgreed] = useState(false);

  const sectionCounts = useMemo(() => {
    const counts = new Map<string, number>();
    exam.exam.sectionOrder.forEach((s) => counts.set(s, 0));
    exam.questions.forEach((q) => counts.set(q.section, (counts.get(q.section) ?? 0) + 1));
    return counts;
  }, [exam]);

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4 sm:p-8">
      <Card className="w-full max-w-3xl border-border/80 shadow-xl">
        <CardHeader className="border-b border-border">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-md bg-primary/15 border border-primary/30 flex items-center justify-center">
              <GraduationCap className="w-5 h-5 text-primary" />
            </div>
            <div>
              <CardTitle className="text-xl">{exam.exam.examTitle}</CardTitle>
              <p className="text-xs text-muted-foreground mt-0.5">
                {exam.exam.examPattern.replace(/_/g, " ")} &middot; General Instructions
              </p>
            </div>
          </div>
        </CardHeader>

        <CardContent className="space-y-6 pt-6">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <StatTile icon={<Clock3 className="w-4 h-4" />} label="Duration" value={`${exam.exam.durationMinutes} min`} />
            <StatTile icon={<ListChecks className="w-4 h-4" />} label="Questions" value={String(exam.questions.length)} />
            <StatTile icon={<ShieldAlert className="w-4 h-4" />} label="Correct" value={`+${exam.exam.markingScheme.correct}`} />
            <StatTile icon={<ShieldAlert className="w-4 h-4" />} label="Incorrect" value={String(exam.exam.markingScheme.incorrect)} />
          </div>

          <div className="flex flex-wrap gap-2">
            {Array.from(sectionCounts.entries()).map(([section, count]) => (
              <Badge key={section} variant="secondary" className="text-xs">
                {section}: {count} questions
              </Badge>
            ))}
          </div>

          <Separator />

          <div className="space-y-3 text-sm text-muted-foreground leading-relaxed max-h-64 overflow-y-auto pr-1">
            <h3 className="font-semibold text-foreground">Please read the instructions carefully</h3>
            <ol className="list-decimal list-inside space-y-2">
              <li>The clock will be set at the server. The countdown timer at the top of the screen will display the remaining time available for you to complete the exam. When the timer reaches zero, the exam will end by itself and be submitted automatically.</li>
              <li>
                The Question Palette displayed on the right side of screen will show the status of each question using one of the following colors:
                <ul className="mt-1.5 space-y-1 pl-1">
                  <li>• <span className="font-medium text-foreground">Grey</span> — Not Visited.</li>
                  <li>• <span className="font-medium text-foreground">Red</span> — Not Answered.</li>
                  <li>• <span className="font-medium text-foreground">Green</span> — Answered.</li>
                  <li>• <span className="font-medium text-foreground">Purple</span> — Marked for Review (may or may not be answered).</li>
                  <li>• <span className="font-medium text-foreground">Purple with green ring</span> — Answered and Marked for Review; will still be considered for evaluation.</li>
                </ul>
              </li>
              <li>Single-correct and Assertion-Reason questions use radio buttons — only one option may be chosen.</li>
              <li>Multiple-correct questions use checkboxes — full marks are given only when the exact correct combination is chosen.</li>
              <li>Integer-type questions require you to type a numeric value using the on-screen input.</li>
              <li>To answer a question, select an option (or type a value) and click "Save &amp; Next".</li>
              <li>To mark a question for review, click "Mark for Review &amp; Next".</li>
              <li>To clear a chosen response, click "Clear Response".</li>
              <li>Marking scheme: Correct answer = <span className="font-medium text-foreground">+{exam.exam.markingScheme.correct}</span> marks, Incorrect answer = <span className="font-medium text-foreground">{exam.exam.markingScheme.incorrect}</span> mark, Unattempted = <span className="font-medium text-foreground">{exam.exam.markingScheme.unattempted}</span> marks.</li>
              <li>Your responses are auto-saved locally in your browser as you navigate, so accidental refreshes will not erase your progress.</li>
              <li>Answers will not be revealed at any point during the test. They become visible only after final submission, in Review Mode.</li>
            </ol>
          </div>

          <Separator />

          <div className="flex items-start gap-2.5">
            <Checkbox
              id="agree-instructions"
              checked={agreed}
              onCheckedChange={(v) => setAgreed(Boolean(v))}
              data-testid="checkbox-agree-instructions"
            />
            <Label htmlFor="agree-instructions" className="font-normal text-sm leading-snug cursor-pointer">
              I have read and understood the instructions. I agree that in case of not adhering to
              the instructions, I shall be liable for any action deemed fit.
            </Label>
          </div>

          <div className="flex justify-between gap-3">
            <Button variant="outline" onClick={onBack} data-testid="button-back-to-loader">
              Back
            </Button>
            <Button
              onClick={onStart}
              disabled={!agreed}
              size="lg"
              className="min-w-[220px]"
              data-testid="button-start-exam"
            >
              I am ready to begin the exam
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function StatTile({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="rounded-md border border-border bg-secondary/30 p-3">
      <div className="flex items-center gap-1.5 text-muted-foreground text-xs">
        {icon}
        {label}
      </div>
      <p className="text-lg font-semibold text-foreground mt-0.5">{value}</p>
    </div>
  );
}
