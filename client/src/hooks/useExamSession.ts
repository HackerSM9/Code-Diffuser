import { useCallback, useEffect, useRef, useState } from "react";
import type {
  AnswerValue,
  ExamData,
  ExamSessionState,
  QuestionStatus,
} from "@/lib/exam/types";
import {
  createInitialSession,
  loadSession,
  saveSession,
} from "@/lib/exam/storage";

export interface UseExamSessionResult {
  session: ExamSessionState;
  currentQuestionId: string;
  currentIndex: number;
  goTo: (index: number) => void;
  goNext: () => void;
  goPrev: () => void;
  setAnswer: (questionId: string, answer: AnswerValue) => void;
  clearResponse: (questionId: string) => void;
  toggleMarkForReview: (questionId: string) => void;
  saveAndNext: (questionId: string, answer: AnswerValue) => void;
  markAndNext: (questionId: string, answer: AnswerValue) => void;
  submit: () => void;
  statusOf: (questionId: string) => QuestionStatus;
  answerOf: (questionId: string) => AnswerValue;
}

function isAttemptedValue(answer: AnswerValue): boolean {
  if (answer === null || answer === undefined) return false;
  if (Array.isArray(answer)) return answer.length > 0;
  if (typeof answer === "string") return answer.trim().length > 0;
  if (typeof answer === "number") return !Number.isNaN(answer);
  return false;
}

function nextStatusOnAnswer(current: QuestionStatus, hasAnswer: boolean): QuestionStatus {
  const wasMarked = current === "marked" || current === "answered_marked";
  if (hasAnswer) {
    return wasMarked ? "answered_marked" : "answered";
  }
  return wasMarked ? "marked" : "visited";
}

export function useExamSession(exam: ExamData): UseExamSessionResult {
  const [session, setSession] = useState<ExamSessionState>(() => {
    const existing = loadSession(exam.exam.examId);
    if (existing && !existing.submitted) {
      // Recompute remaining time based on wall-clock elapsed since start,
      // so refreshing the tab doesn't grant extra time.
      const elapsed = Math.floor((Date.now() - existing.startedAt) / 1000);
      const totalSeconds = existing.durationMinutes * 60;
      const remaining = Math.max(0, totalSeconds - elapsed);
      return { ...existing, remainingSeconds: remaining };
    }
    const fresh = createInitialSession(exam);
    fresh.responses[exam.questions[0].questionId] = {
      ...fresh.responses[exam.questions[0].questionId],
      status: "visited",
    };
    return fresh;
  });

  const sessionRef = useRef(session);
  sessionRef.current = session;

  // Autosave on every change
  useEffect(() => {
    saveSession(session);
  }, [session]);

  // Timer tick
  useEffect(() => {
    if (session.submitted) return;
    const interval = setInterval(() => {
      setSession((prev) => {
        if (prev.submitted) return prev;
        const nextRemaining = Math.max(0, prev.remainingSeconds - 1);
        return { ...prev, remainingSeconds: nextRemaining };
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [session.submitted]);

  const currentIndex = session.currentIndex;
  const currentQuestionId = exam.questions[currentIndex].questionId;

  const goTo = useCallback(
    (index: number) => {
      if (index < 0 || index >= exam.questions.length) return;
      setSession((prev) => {
        const targetId = exam.questions[index].questionId;
        const targetState = prev.responses[targetId];
        const updatedResponses = { ...prev.responses };
        if (targetState.status === "not_visited") {
          updatedResponses[targetId] = { ...targetState, status: "visited" };
        }
        return { ...prev, currentIndex: index, responses: updatedResponses };
      });
    },
    [exam.questions]
  );

  const goNext = useCallback(() => goTo(currentIndex + 1), [goTo, currentIndex]);
  const goPrev = useCallback(() => goTo(currentIndex - 1), [goTo, currentIndex]);

  const setAnswer = useCallback((questionId: string, answer: AnswerValue) => {
    setSession((prev) => {
      const cur = prev.responses[questionId];
      const hasAnswer = isAttemptedValue(answer);
      return {
        ...prev,
        responses: {
          ...prev.responses,
          [questionId]: {
            answer,
            status: nextStatusOnAnswer(cur.status, hasAnswer),
          },
        },
      };
    });
  }, []);

  const clearResponse = useCallback((questionId: string) => {
    setSession((prev) => {
      const cur = prev.responses[questionId];
      const wasMarked = cur.status === "marked" || cur.status === "answered_marked";
      return {
        ...prev,
        responses: {
          ...prev.responses,
          [questionId]: {
            answer: null,
            status: wasMarked ? "marked" : "visited",
          },
        },
      };
    });
  }, []);

  const toggleMarkForReview = useCallback((questionId: string) => {
    setSession((prev) => {
      const cur = prev.responses[questionId];
      const hasAnswer = isAttemptedValue(cur.answer);
      const isMarked = cur.status === "marked" || cur.status === "answered_marked";
      let newStatus: QuestionStatus;
      if (isMarked) {
        newStatus = hasAnswer ? "answered" : "visited";
      } else {
        newStatus = hasAnswer ? "answered_marked" : "marked";
      }
      return {
        ...prev,
        responses: {
          ...prev.responses,
          [questionId]: { ...cur, status: newStatus },
        },
      };
    });
  }, []);

  const saveAndNext = useCallback(
    (questionId: string, answer: AnswerValue) => {
      setAnswer(questionId, answer);
      goNext();
    },
    [setAnswer, goNext]
  );

  const markAndNext = useCallback(
    (questionId: string, answer: AnswerValue) => {
      setAnswer(questionId, answer);
      setSession((prev) => {
        const cur = prev.responses[questionId];
        const hasAnswer = isAttemptedValue(cur.answer);
        const newStatus: QuestionStatus = hasAnswer ? "answered_marked" : "marked";
        return {
          ...prev,
          responses: {
            ...prev.responses,
            [questionId]: { ...cur, status: newStatus },
          },
        };
      });
      goNext();
    },
    [setAnswer, goNext]
  );

  const submit = useCallback(() => {
    setSession((prev) => ({
      ...prev,
      submitted: true,
      submittedAt: Date.now(),
    }));
  }, []);

  const statusOf = useCallback(
    (questionId: string) => session.responses[questionId]?.status ?? "not_visited",
    [session.responses]
  );

  const answerOf = useCallback(
    (questionId: string) => session.responses[questionId]?.answer ?? null,
    [session.responses]
  );

  // Auto-submit when time runs out
  useEffect(() => {
    if (!session.submitted && session.remainingSeconds <= 0) {
      submit();
    }
  }, [session.remainingSeconds, session.submitted, submit]);

  return {
    session,
    currentQuestionId,
    currentIndex,
    goTo,
    goNext,
    goPrev,
    setAnswer,
    clearResponse,
    toggleMarkForReview,
    saveAndNext,
    markAndNext,
    submit,
    statusOf,
    answerOf,
  };
}
