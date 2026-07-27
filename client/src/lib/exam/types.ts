/**
 * ============================================================================
 * JEE Simulator — Fixed JSON Contract (schemaVersion "1.0")
 * ============================================================================
 * These types are the single source of truth for the data contract accepted
 * by the app. The shape MUST NOT change across app versions. Every question,
 * regardless of `type`, uses the exact same object shape — unused fields are
 * simply omitted/undefined for that type.
 * ============================================================================
 */

export const SCHEMA_VERSION = "1.0" as const;

export type SectionName = "PHYSICS" | "CHEMISTRY" | "MATHEMATICS";

export type QuestionType =
  | "single_correct"
  | "multiple_correct"
  | "integer_numerical"
  | "assertion_reason";

export interface MarkingScheme {
  correct: number;
  incorrect: number;
  unattempted: number;
}

export interface ExamMeta {
  examId: string;
  examTitle: string;
  examPattern: "JEE_MAIN";
  createdAt: string;
  durationMinutes: number;
  sectionOrder: SectionName[];
  markingScheme: MarkingScheme;
}

export interface QuestionOption {
  id: string; // e.g. "A" | "B" | "C" | "D"
  text: string;
}

/**
 * Canonical question object. Same shape is reused for every `type`:
 *  - single_correct:      options[] required, correctAnswer: string (option id)
 *  - multiple_correct:    options[] required, correctAnswer: string[] (option ids)
 *  - integer_numerical:   options omitted, correctAnswer: number, tolerance?: number
 *  - assertion_reason:    assertion + reason required, options[] required (fixed
 *                         4-choice set), correctAnswer: string (option id)
 */
export interface ExamQuestion {
  questionId: string;
  section: SectionName;
  type: QuestionType;
  questionNumber: number;
  questionText: string;
  assertion?: string;
  reason?: string;
  options?: QuestionOption[];
  correctAnswer: string | string[] | number;
  tolerance?: number;
  explanation?: string;
  imageUrl?: string;
}

export interface ExamData {
  schemaVersion: "1.0";
  appName: string;
  exam: ExamMeta;
  questions: ExamQuestion[];
}

/** Answer value shapes keyed by question type */
export type AnswerValue = string | string[] | number | null;

export type QuestionStatus =
  | "not_visited"
  | "visited"
  | "answered"
  | "marked"
  | "answered_marked";

export interface QuestionRuntimeState {
  status: QuestionStatus;
  answer: AnswerValue;
}

export interface ExamSessionState {
  examId: string;
  createdAt: string;
  startedAt: number; // epoch ms
  durationMinutes: number;
  remainingSeconds: number;
  currentIndex: number;
  submitted: boolean;
  submittedAt: number | null;
  responses: Record<string, QuestionRuntimeState>;
}

export interface QuestionScoreDetail {
  questionId: string;
  section: SectionName;
  type: QuestionType;
  status: "correct" | "incorrect" | "unattempted";
  marksAwarded: number;
  userAnswer: AnswerValue;
  correctAnswer: string | string[] | number;
}

export interface SectionScoreSummary {
  section: SectionName;
  correct: number;
  incorrect: number;
  unattempted: number;
  marks: number;
  total: number;
}

export interface ExamResult {
  totalMarks: number;
  maxMarks: number;
  correctCount: number;
  incorrectCount: number;
  unattemptedCount: number;
  accuracy: number; // percentage of attempted that were correct
  timeTakenSeconds: number;
  details: QuestionScoreDetail[];
  sections: SectionScoreSummary[];
}
