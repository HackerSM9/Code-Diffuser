import type { ExamData, ExamSessionState, QuestionRuntimeState } from "./types";

const STORAGE_PREFIX = "jee-simulator:v1";

function sessionKey(examId: string): string {
  return `${STORAGE_PREFIX}:session:${examId}`;
}

function examDataKey(): string {
  return `${STORAGE_PREFIX}:lastExamData`;
}

export function saveExamData(exam: ExamData): void {
  try {
    localStorage.setItem(examDataKey(), JSON.stringify(exam));
  } catch {
    // storage may be unavailable (private mode / quota) — fail silently,
    // the app still works without persistence.
  }
}

export function loadExamData(): ExamData | null {
  try {
    const raw = localStorage.getItem(examDataKey());
    if (!raw) return null;
    return JSON.parse(raw) as ExamData;
  } catch {
    return null;
  }
}

export function clearExamData(): void {
  try {
    localStorage.removeItem(examDataKey());
  } catch {
    // ignore
  }
}

export function saveSession(state: ExamSessionState): void {
  try {
    localStorage.setItem(sessionKey(state.examId), JSON.stringify(state));
  } catch {
    // ignore quota / privacy errors — autosave is best-effort
  }
}

export function loadSession(examId: string): ExamSessionState | null {
  try {
    const raw = localStorage.getItem(sessionKey(examId));
    if (!raw) return null;
    return JSON.parse(raw) as ExamSessionState;
  } catch {
    return null;
  }
}

export function clearSession(examId: string): void {
  try {
    localStorage.removeItem(sessionKey(examId));
  } catch {
    // ignore
  }
}

export function createInitialSession(exam: ExamData): ExamSessionState {
  const responses: Record<string, QuestionRuntimeState> = {};
  exam.questions.forEach((q) => {
    responses[q.questionId] = { status: "not_visited", answer: null };
  });

  return {
    examId: exam.exam.examId,
    createdAt: exam.exam.createdAt,
    startedAt: Date.now(),
    durationMinutes: exam.exam.durationMinutes,
    remainingSeconds: exam.exam.durationMinutes * 60,
    currentIndex: 0,
    submitted: false,
    submittedAt: null,
    responses,
  };
}
