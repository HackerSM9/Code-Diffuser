import type {
  AnswerValue,
  ExamData,
  ExamQuestion,
  ExamResult,
  QuestionRuntimeState,
  QuestionScoreDetail,
  SectionName,
  SectionScoreSummary,
} from "./types";

function arraysEqualAsSets(a: string[], b: string[]): boolean {
  if (a.length !== b.length) return false;
  const sa = new Set(a);
  const sb = new Set(b);
  if (sa.size !== sb.size) return false;
  return Array.from(sa).every((v) => sb.has(v));
}

function isAttempted(answer: AnswerValue): boolean {
  if (answer === null || answer === undefined) return false;
  if (typeof answer === "string") return answer.trim().length > 0;
  if (Array.isArray(answer)) return answer.length > 0;
  if (typeof answer === "number") return !Number.isNaN(answer);
  return false;
}

function isCorrectAnswer(question: ExamQuestion, answer: AnswerValue): boolean {
  if (!isAttempted(answer)) return false;

  switch (question.type) {
    case "single_correct":
    case "assertion_reason":
      return answer === question.correctAnswer;

    case "multiple_correct": {
      const correct = question.correctAnswer as string[];
      const given = answer as string[];
      return arraysEqualAsSets(correct, given);
    }

    case "integer_numerical": {
      const correct = question.correctAnswer as number;
      const given = Number(answer);
      if (Number.isNaN(given)) return false;
      const tolerance = question.tolerance ?? 0;
      return Math.abs(given - correct) <= tolerance;
    }

    default:
      return false;
  }
}

/**
 * Computes the full exam result from the fixed marking scheme
 * (+4 correct / -1 incorrect / 0 unattempted) applied per-question.
 */
export function scoreExam(
  exam: ExamData,
  responses: Record<string, QuestionRuntimeState>,
  timeTakenSeconds: number
): ExamResult {
  const { correct: correctMarks, incorrect: incorrectMarks } = exam.exam.markingScheme;

  const details: QuestionScoreDetail[] = [];
  const sectionMap = new Map<SectionName, SectionScoreSummary>();

  for (const section of exam.exam.sectionOrder) {
    sectionMap.set(section, {
      section,
      correct: 0,
      incorrect: 0,
      unattempted: 0,
      marks: 0,
      total: 0,
    });
  }

  let totalMarks = 0;
  let correctCount = 0;
  let incorrectCount = 0;
  let unattemptedCount = 0;

  for (const question of exam.questions) {
    const state = responses[question.questionId];
    const answer: AnswerValue = state ? state.answer : null;
    const attempted = isAttempted(answer);

    let status: "correct" | "incorrect" | "unattempted";
    let marksAwarded: number;

    if (!attempted) {
      status = "unattempted";
      marksAwarded = 0;
      unattemptedCount += 1;
    } else if (isCorrectAnswer(question, answer)) {
      status = "correct";
      marksAwarded = correctMarks;
      correctCount += 1;
    } else {
      status = "incorrect";
      marksAwarded = incorrectMarks;
      incorrectCount += 1;
    }

    totalMarks += marksAwarded;

    details.push({
      questionId: question.questionId,
      section: question.section,
      type: question.type,
      status,
      marksAwarded,
      userAnswer: answer,
      correctAnswer: question.correctAnswer,
    });

    if (!sectionMap.has(question.section)) {
      sectionMap.set(question.section, {
        section: question.section,
        correct: 0,
        incorrect: 0,
        unattempted: 0,
        marks: 0,
        total: 0,
      });
    }
    const sec = sectionMap.get(question.section)!;
    sec.total += 1;
    sec.marks += marksAwarded;
    if (status === "correct") sec.correct += 1;
    else if (status === "incorrect") sec.incorrect += 1;
    else sec.unattempted += 1;
  }

  const attemptedTotal = correctCount + incorrectCount;
  const accuracy = attemptedTotal > 0 ? (correctCount / attemptedTotal) * 100 : 0;
  const maxMarks = exam.questions.length * correctMarks;

  return {
    totalMarks,
    maxMarks,
    correctCount,
    incorrectCount,
    unattemptedCount,
    accuracy,
    timeTakenSeconds,
    details,
    sections: Array.from(sectionMap.values()),
  };
}
