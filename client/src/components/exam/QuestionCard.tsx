import { cn } from "@/lib/utils";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { CheckCircle2, XCircle, MinusCircle } from "lucide-react";
import type { AnswerValue, ExamQuestion } from "@/lib/exam/types";

interface QuestionCardProps {
  question: ExamQuestion;
  answer: AnswerValue;
  onChange: (answer: AnswerValue) => void;
  /** When true, reveals correctness, correct answer, and explanation. */
  reviewMode?: boolean;
  disabled?: boolean;
}

function optionState(
  reviewMode: boolean | undefined,
  optionId: string,
  question: ExamQuestion,
  answer: AnswerValue
): "correct" | "incorrect-selected" | "neutral" {
  if (!reviewMode) return "neutral";
  const correct = question.correctAnswer;
  const isCorrectOption = Array.isArray(correct)
    ? correct.includes(optionId)
    : correct === optionId;
  const isSelected = Array.isArray(answer) ? answer.includes(optionId) : answer === optionId;

  if (isCorrectOption) return "correct";
  if (isSelected && !isCorrectOption) return "incorrect-selected";
  return "neutral";
}

export function QuestionCard({
  question,
  answer,
  onChange,
  reviewMode = false,
  disabled = false,
}: QuestionCardProps) {
  return (
    <div className="space-y-6" data-testid={`question-card-${question.questionId}`}>
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-center gap-2 flex-wrap">
          <Badge variant="secondary" className="font-mono">
            Q{question.questionNumber}
          </Badge>
          <Badge variant="outline">{question.section}</Badge>
          <Badge variant="outline" className="capitalize">
            {question.type.replace(/_/g, " ")}
          </Badge>
          <span className="text-xs text-muted-foreground">
            +{4} / -{1}
          </span>
        </div>
        {reviewMode && <ReviewBadge question={question} answer={answer} />}
      </div>

      {question.type === "assertion_reason" ? (
        <div className="space-y-3">
          <div className="rounded-lg border border-border bg-secondary/30 p-4 space-y-3">
            <div>
              <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                Assertion (A)
              </span>
              <p className="text-foreground mt-1 leading-relaxed">{question.assertion}</p>
            </div>
            <div>
              <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                Reason (R)
              </span>
              <p className="text-foreground mt-1 leading-relaxed">{question.reason}</p>
            </div>
          </div>
          <p className="text-foreground leading-relaxed">{question.questionText}</p>
        </div>
      ) : (
        <p
          className="text-foreground text-base leading-relaxed whitespace-pre-wrap"
          data-testid="text-question-body"
        >
          {question.questionText}
        </p>
      )}

      {question.imageUrl && (
        <img
          src={question.imageUrl}
          alt={`Diagram for question ${question.questionNumber}`}
          className="max-h-72 rounded-md border border-border object-contain bg-white"
        />
      )}

      <div className="pt-2">
        {question.type === "single_correct" || question.type === "assertion_reason" ? (
          <RadioGroup
            value={typeof answer === "string" ? answer : undefined}
            onValueChange={(v) => onChange(v)}
            disabled={disabled}
            className="space-y-3"
          >
            {question.options?.map((opt) => {
              const state = optionState(reviewMode, opt.id, question, answer);
              return (
                <div
                  key={opt.id}
                  className={cn(
                    "flex items-center gap-3 rounded-md border p-3 transition-colors",
                    state === "neutral" && "border-border hover-elevate",
                    state === "correct" && "border-[hsl(var(--success))] bg-[hsl(var(--success))]/10",
                    state === "incorrect-selected" && "border-destructive bg-destructive/10"
                  )}
                >
                  <RadioGroupItem
                    value={opt.id}
                    id={`${question.questionId}-${opt.id}`}
                    data-testid={`radio-option-${opt.id}`}
                  />
                  <Label
                    htmlFor={`${question.questionId}-${opt.id}`}
                    className="flex-1 cursor-pointer font-normal text-sm leading-relaxed"
                  >
                    <span className="font-semibold mr-2">{opt.id}.</span>
                    {opt.text}
                  </Label>
                  {reviewMode && state === "correct" && (
                    <CheckCircle2 className="w-4 h-4 text-[hsl(var(--success))] shrink-0" />
                  )}
                  {reviewMode && state === "incorrect-selected" && (
                    <XCircle className="w-4 h-4 text-destructive shrink-0" />
                  )}
                </div>
              );
            })}
          </RadioGroup>
        ) : null}

        {question.type === "multiple_correct" ? (
          <div className="space-y-3">
            {question.options?.map((opt) => {
              const selected = Array.isArray(answer) ? answer.includes(opt.id) : false;
              const state = optionState(reviewMode, opt.id, question, answer);
              return (
                <div
                  key={opt.id}
                  className={cn(
                    "flex items-center gap-3 rounded-md border p-3 transition-colors",
                    state === "neutral" && "border-border hover-elevate",
                    state === "correct" && "border-[hsl(var(--success))] bg-[hsl(var(--success))]/10",
                    state === "incorrect-selected" && "border-destructive bg-destructive/10"
                  )}
                >
                  <Checkbox
                    id={`${question.questionId}-${opt.id}`}
                    checked={selected}
                    disabled={disabled}
                    onCheckedChange={(checked) => {
                      const current = Array.isArray(answer) ? [...answer] : [];
                      if (checked) {
                        onChange(Array.from(new Set([...current, opt.id])));
                      } else {
                        onChange(current.filter((id) => id !== opt.id));
                      }
                    }}
                    data-testid={`checkbox-option-${opt.id}`}
                  />
                  <Label
                    htmlFor={`${question.questionId}-${opt.id}`}
                    className="flex-1 cursor-pointer font-normal text-sm leading-relaxed"
                  >
                    <span className="font-semibold mr-2">{opt.id}.</span>
                    {opt.text}
                  </Label>
                  {reviewMode && state === "correct" && (
                    <CheckCircle2 className="w-4 h-4 text-[hsl(var(--success))] shrink-0" />
                  )}
                  {reviewMode && state === "incorrect-selected" && (
                    <XCircle className="w-4 h-4 text-destructive shrink-0" />
                  )}
                </div>
              );
            })}
            <p className="text-xs text-muted-foreground">
              Select all options that apply. Full marks are awarded only for the exact correct
              combination.
            </p>
          </div>
        ) : null}

        {question.type === "integer_numerical" ? (
          <div className="space-y-2 max-w-xs">
            <Label htmlFor={`${question.questionId}-int`} className="text-xs text-muted-foreground">
              Enter your numeric answer
            </Label>
            <Input
              id={`${question.questionId}-int`}
              type="number"
              inputMode="decimal"
              step="any"
              disabled={disabled}
              value={typeof answer === "number" ? answer : ""}
              onChange={(e) => {
                const v = e.target.value;
                onChange(v === "" ? null : Number(v));
              }}
              placeholder="e.g. 42"
              className={cn(
                "font-mono text-base",
                reviewMode &&
                  (Number(answer) === Number(question.correctAnswer)
                    ? "border-[hsl(var(--success))]"
                    : answer !== null && "border-destructive")
              )}
              data-testid="input-integer-answer"
            />
            {reviewMode && (
              <p className="text-xs text-muted-foreground">
                Correct answer:{" "}
                <span className="font-mono font-semibold text-[hsl(var(--success))]">
                  {String(question.correctAnswer)}
                </span>
                {question.tolerance ? ` (± ${question.tolerance})` : ""}
              </p>
            )}
          </div>
        ) : null}
      </div>

      {reviewMode && question.explanation && (
        <div
          className="rounded-lg border border-border bg-secondary/30 p-4"
          data-testid="text-explanation"
        >
          <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
            Explanation
          </span>
          <p className="text-sm text-foreground mt-1.5 leading-relaxed">{question.explanation}</p>
        </div>
      )}
    </div>
  );
}

function ReviewBadge({ question, answer }: { question: ExamQuestion; answer: AnswerValue }) {
  const attempted =
    answer !== null &&
    answer !== undefined &&
    !(Array.isArray(answer) && answer.length === 0) &&
    !(typeof answer === "string" && answer.trim() === "");

  if (!attempted) {
    return (
      <Badge variant="outline" className="gap-1 text-muted-foreground">
        <MinusCircle className="w-3.5 h-3.5" />
        Unattempted
      </Badge>
    );
  }

  let correct = false;
  if (question.type === "multiple_correct" && Array.isArray(question.correctAnswer)) {
    const correctSet = new Set(question.correctAnswer);
    const givenSet = new Set(Array.isArray(answer) ? answer : []);
    correct =
      correctSet.size === givenSet.size &&
      Array.from(correctSet).every((v) => givenSet.has(v));
  } else if (question.type === "integer_numerical") {
    const tolerance = question.tolerance ?? 0;
    correct = Math.abs(Number(answer) - Number(question.correctAnswer)) <= tolerance;
  } else {
    correct = answer === question.correctAnswer;
  }

  return correct ? (
    <Badge className="gap-1 bg-[hsl(var(--success))] text-[hsl(222_47%_11%)] border-transparent">
      <CheckCircle2 className="w-3.5 h-3.5" />
      Correct (+4)
    </Badge>
  ) : (
    <Badge variant="destructive" className="gap-1">
      <XCircle className="w-3.5 h-3.5" />
      Incorrect (-1)
    </Badge>
  );
}
