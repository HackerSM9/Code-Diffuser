import type {
  ExamData,
  ExamMeta,
  ExamQuestion,
  MarkingScheme,
  QuestionOption,
  QuestionType,
  SectionName,
} from "./types";

export interface ValidationIssue {
  path: string;
  message: string;
}

export interface ValidationResult {
  valid: boolean;
  data: ExamData | null;
  errors: ValidationIssue[];
}

const VALID_SECTIONS: SectionName[] = ["PHYSICS", "CHEMISTRY", "MATHEMATICS"];
const VALID_TYPES: QuestionType[] = [
  "single_correct",
  "multiple_correct",
  "integer_numerical",
  "assertion_reason",
];

function isPlainObject(v: unknown): v is Record<string, unknown> {
  return typeof v === "object" && v !== null && !Array.isArray(v);
}

function isNonEmptyString(v: unknown): v is string {
  return typeof v === "string" && v.trim().length > 0;
}

function pushErr(errors: ValidationIssue[], path: string, message: string) {
  errors.push({ path, message });
}

function validateMarkingScheme(
  raw: unknown,
  errors: ValidationIssue[]
): MarkingScheme | null {
  if (!isPlainObject(raw)) {
    pushErr(errors, "exam.markingScheme", "markingScheme must be an object");
    return null;
  }
  const { correct, incorrect, unattempted } = raw as Record<string, unknown>;
  if (correct !== 4) {
    pushErr(
      errors,
      "exam.markingScheme.correct",
      "markingScheme.correct must be exactly 4 (fixed JEE marking scheme)"
    );
  }
  if (incorrect !== -1) {
    pushErr(
      errors,
      "exam.markingScheme.incorrect",
      "markingScheme.incorrect must be exactly -1 (fixed JEE marking scheme)"
    );
  }
  if (unattempted !== 0) {
    pushErr(
      errors,
      "exam.markingScheme.unattempted",
      "markingScheme.unattempted must be exactly 0 (fixed JEE marking scheme)"
    );
  }
  if (
    typeof correct === "number" &&
    typeof incorrect === "number" &&
    typeof unattempted === "number"
  ) {
    return { correct, incorrect, unattempted };
  }
  return null;
}

function validateExamMeta(
  raw: unknown,
  errors: ValidationIssue[]
): ExamMeta | null {
  if (!isPlainObject(raw)) {
    pushErr(errors, "exam", "exam must be an object");
    return null;
  }

  const r = raw as Record<string, unknown>;

  if (!isNonEmptyString(r.examId)) {
    pushErr(errors, "exam.examId", "examId is required and must be a non-empty string");
  }
  if (!isNonEmptyString(r.examTitle)) {
    pushErr(errors, "exam.examTitle", "examTitle is required and must be a non-empty string");
  }
  if (r.examPattern !== "JEE_MAIN") {
    pushErr(errors, "exam.examPattern", 'examPattern must be exactly "JEE_MAIN"');
  }
  if (!isNonEmptyString(r.createdAt) || Number.isNaN(Date.parse(r.createdAt as string))) {
    pushErr(errors, "exam.createdAt", "createdAt must be a valid ISO-8601 date string");
  }
  if (typeof r.durationMinutes !== "number" || r.durationMinutes <= 0) {
    pushErr(errors, "exam.durationMinutes", "durationMinutes must be a positive number");
  }

  let sectionOrder: SectionName[] = [];
  if (!Array.isArray(r.sectionOrder) || r.sectionOrder.length === 0) {
    pushErr(errors, "exam.sectionOrder", "sectionOrder must be a non-empty array");
  } else {
    r.sectionOrder.forEach((s, i) => {
      if (!VALID_SECTIONS.includes(s as SectionName)) {
        pushErr(
          errors,
          `exam.sectionOrder[${i}]`,
          `Invalid section "${String(s)}". Must be one of ${VALID_SECTIONS.join(", ")}`
        );
      }
    });
    sectionOrder = r.sectionOrder as SectionName[];
  }

  const markingScheme = validateMarkingScheme(r.markingScheme, errors);

  if (errors.length > 0) return null;

  return {
    examId: r.examId as string,
    examTitle: r.examTitle as string,
    examPattern: "JEE_MAIN",
    createdAt: r.createdAt as string,
    durationMinutes: r.durationMinutes as number,
    sectionOrder,
    markingScheme: markingScheme as MarkingScheme,
  };
}

function validateOptions(
  raw: unknown,
  path: string,
  errors: ValidationIssue[]
): QuestionOption[] | null {
  if (!Array.isArray(raw) || raw.length < 2) {
    pushErr(errors, path, "options must be an array with at least 2 items");
    return null;
  }
  const options: QuestionOption[] = [];
  let ok = true;
  raw.forEach((opt, i) => {
    if (!isPlainObject(opt) || !isNonEmptyString(opt.id) || !isNonEmptyString(opt.text)) {
      pushErr(errors, `${path}[${i}]`, "each option requires non-empty id and text");
      ok = false;
      return;
    }
    options.push({ id: opt.id as string, text: opt.text as string });
  });
  return ok ? options : null;
}

function validateQuestion(
  raw: unknown,
  index: number,
  sectionOrder: SectionName[],
  errors: ValidationIssue[]
): ExamQuestion | null {
  const path = `questions[${index}]`;
  if (!isPlainObject(raw)) {
    pushErr(errors, path, "question must be an object");
    return null;
  }
  const r = raw as Record<string, unknown>;
  const localErrors: ValidationIssue[] = [];

  if (!isNonEmptyString(r.questionId)) {
    pushErr(localErrors, `${path}.questionId`, "questionId is required");
  }
  if (!VALID_SECTIONS.includes(r.section as SectionName)) {
    pushErr(
      localErrors,
      `${path}.section`,
      `Invalid section "${String(r.section)}". Must be one of ${VALID_SECTIONS.join(", ")}`
    );
  } else if (!sectionOrder.includes(r.section as SectionName)) {
    pushErr(
      localErrors,
      `${path}.section`,
      `Section "${String(r.section)}" is not listed in exam.sectionOrder`
    );
  }
  if (!VALID_TYPES.includes(r.type as QuestionType)) {
    pushErr(
      localErrors,
      `${path}.type`,
      `Invalid type "${String(r.type)}". Must be one of ${VALID_TYPES.join(", ")}`
    );
  }
  if (typeof r.questionNumber !== "number") {
    pushErr(localErrors, `${path}.questionNumber`, "questionNumber must be a number");
  }
  if (!isNonEmptyString(r.questionText)) {
    pushErr(localErrors, `${path}.questionText`, "questionText is required");
  }

  const type = r.type as QuestionType;
  let options: QuestionOption[] | null | undefined = undefined;

  if (type === "single_correct" || type === "multiple_correct" || type === "assertion_reason") {
    options = validateOptions(r.options, `${path}.options`, localErrors);
  }

  if (type === "assertion_reason") {
    if (!isNonEmptyString(r.assertion)) {
      pushErr(localErrors, `${path}.assertion`, "assertion is required for assertion_reason questions");
    }
    if (!isNonEmptyString(r.reason)) {
      pushErr(localErrors, `${path}.reason`, "reason is required for assertion_reason questions");
    }
  }

  // correctAnswer validation depends on type
  if (type === "single_correct" || type === "assertion_reason") {
    if (!isNonEmptyString(r.correctAnswer)) {
      pushErr(localErrors, `${path}.correctAnswer`, "correctAnswer must be a string option id");
    } else if (options && !options.some((o) => o.id === r.correctAnswer)) {
      pushErr(localErrors, `${path}.correctAnswer`, "correctAnswer must match one of the option ids");
    }
  } else if (type === "multiple_correct") {
    if (!Array.isArray(r.correctAnswer) || r.correctAnswer.length === 0) {
      pushErr(localErrors, `${path}.correctAnswer`, "correctAnswer must be a non-empty array of option ids");
    } else if (options) {
      const optionIds = new Set(options.map((o) => o.id));
      (r.correctAnswer as unknown[]).forEach((a, i) => {
        if (typeof a !== "string" || !optionIds.has(a)) {
          pushErr(
            localErrors,
            `${path}.correctAnswer[${i}]`,
            "each correctAnswer entry must match one of the option ids"
          );
        }
      });
    }
  } else if (type === "integer_numerical") {
    if (typeof r.correctAnswer !== "number") {
      pushErr(localErrors, `${path}.correctAnswer`, "correctAnswer must be a number for integer_numerical");
    }
    if (r.tolerance !== undefined && typeof r.tolerance !== "number") {
      pushErr(localErrors, `${path}.tolerance`, "tolerance, if present, must be a number");
    }
  }

  if (r.explanation !== undefined && typeof r.explanation !== "string") {
    pushErr(localErrors, `${path}.explanation`, "explanation, if present, must be a string");
  }
  if (r.imageUrl !== undefined && typeof r.imageUrl !== "string") {
    pushErr(localErrors, `${path}.imageUrl`, "imageUrl, if present, must be a string");
  }

  errors.push(...localErrors);
  if (localErrors.length > 0) return null;

  return {
    questionId: r.questionId as string,
    section: r.section as SectionName,
    type,
    questionNumber: r.questionNumber as number,
    questionText: r.questionText as string,
    assertion: r.assertion as string | undefined,
    reason: r.reason as string | undefined,
    options: options ?? undefined,
    correctAnswer: r.correctAnswer as string | string[] | number,
    tolerance: r.tolerance as number | undefined,
    explanation: r.explanation as string | undefined,
    imageUrl: r.imageUrl as string | undefined,
  };
}

/**
 * Validates a parsed JSON payload against the fixed v1.0 schema.
 * Never mutates its input; returns a structured list of human-readable
 * validation issues so the UI can render a precise error screen.
 */
export function validateExamJson(raw: unknown): ValidationResult {
  const errors: ValidationIssue[] = [];

  if (!isPlainObject(raw)) {
    return {
      valid: false,
      data: null,
      errors: [{ path: "$", message: "Top-level JSON must be an object" }],
    };
  }

  const r = raw as Record<string, unknown>;

  if (r.schemaVersion !== "1.0") {
    pushErr(
      errors,
      "schemaVersion",
      `schemaVersion must be exactly "1.0". Received: ${JSON.stringify(r.schemaVersion)}`
    );
  }
  if (!isNonEmptyString(r.appName)) {
    pushErr(errors, "appName", "appName is required and must be a non-empty string");
  }

  const exam = validateExamMeta(r.exam, errors);

  if (!Array.isArray(r.questions) || r.questions.length === 0) {
    pushErr(errors, "questions", "questions must be a non-empty array");
    return { valid: false, data: null, errors };
  }

  const sectionOrder = exam?.sectionOrder ?? VALID_SECTIONS;
  const questions: ExamQuestion[] = [];
  const seenIds = new Set<string>();

  r.questions.forEach((q, i) => {
    const validated = validateQuestion(q, i, sectionOrder, errors);
    if (validated) {
      if (seenIds.has(validated.questionId)) {
        pushErr(errors, `questions[${i}].questionId`, `Duplicate questionId "${validated.questionId}"`);
      }
      seenIds.add(validated.questionId);
      questions.push(validated);
    }
  });

  if (errors.length > 0 || !exam) {
    return { valid: false, data: null, errors };
  }

  return {
    valid: true,
    data: {
      schemaVersion: "1.0",
      appName: r.appName as string,
      exam,
      questions,
    },
    errors: [],
  };
}
