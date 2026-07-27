# JEE Simulator

## Overview

JEE Simulator is a fully client-side, NTA JEE-Main-style Computer Based Test
(CBT) experience. It loads exam papers from a single **fixed JSON v1.0
schema**, renders questions one at a time with a live question palette,
enforces the standard JEE marking scheme (+4 / -1 / 0), and only reveals
correct answers and explanations after the candidate submits the exam.

The app never depends on a backend for its core exam flow — everything
(loading, validation, timing, autosave, scoring, review) runs in the browser.

## Data Contract

The app accepts **exactly one** JSON shape, defined in
`client/src/lib/exam/types.ts` and enforced by
`client/src/lib/exam/validateExam.ts`:

```jsonc
{
  "schemaVersion": "1.0",
  "appName": "JEE Simulator",
  "exam": {
    "examId": "string",
    "examTitle": "string",
    "examPattern": "JEE_MAIN",
    "createdAt": "ISO-8601 string",
    "durationMinutes": 180,
    "sectionOrder": ["PHYSICS", "CHEMISTRY", "MATHEMATICS"],
    "markingScheme": { "correct": 4, "incorrect": -1, "unattempted": 0 }
  },
  "questions": [ /* ExamQuestion[] — see types.ts */ ]
}
```

Every question object (regardless of `type`) shares the exact same shape.
Supported `type` values: `single_correct`, `multiple_correct`,
`integer_numerical`, `assertion_reason`.

The marking scheme is validated to always be `+4 / -1 / 0` — the schema is
rejected otherwise. `schemaVersion` must be exactly `"1.0"`.

A ready-to-use example exam is bundled at `client/public/sample-exam.json`
and can be loaded via the "Local Import (Demo)" option on the landing screen.

## Architecture

### System Architecture
- **Framework**: React 18 with TypeScript
- **Routing**: Wouter (single route; the exam flow is a client-side state
  machine, not multi-page)
- **State Management**: Local React state + a dedicated `useExamSession` hook,
  persisted to `localStorage` for autosave/resume
- **Styling**: Tailwind CSS with CSS variables, dark exam theme by default
- **UI Components**: shadcn/ui (Radix UI primitives + Tailwind)
- **Build Tool**: Vite

### Exam Engine (`client/src/lib/exam/`)
- `types.ts` — the fixed v1.0 schema types (single source of truth)
- `validateExam.ts` — structural + business-rule validation with detailed,
  human-readable error paths
- `scoreExam.ts` — pure scoring function implementing the fixed marking
  scheme, including exact-set matching for `multiple_correct` and optional
  `tolerance` for `integer_numerical`
- `storage.ts` — localStorage persistence for the loaded exam JSON and the
  in-progress session (responses, timer, navigation state)

### Exam UI (`client/src/components/exam/`)
- `JsonLoader` — paste / upload / local-import + validation error screen
- `ExamInstructions` — NTA-style instructions screen before the timer starts
- `ExamHeader` / `ExamTimer` — sticky header with countdown timer
- `QuestionCard` — renders all 4 question types from the same object shape
- `QuestionPalette` — status-colored question grid, grouped by section
- `NavigationControls` — Previous / Next / Mark for Review / Clear Response /
  Save & Next / Submit
- `SubmitConfirmDialog` — pre-submission confirmation with response summary
- `ResultSummary` — score, accuracy, section-wise breakdown, time taken
- `ReviewMode` — post-submission answer + explanation review, palette intact

### Backend
A minimal Express server exists only to serve the built client and a health
check endpoint (`/api/health`). No database or external API is required.

## Local Development

```bash
npm install
npm run dev      # starts the Express + Vite dev server on :5000
npm run build    # production build (client + server bundle)
npm start        # run the production build
```

## Notes / Non-Goals

- The JSON schema and marking scheme are intentionally fixed; the app does
  not attempt to auto-detect or support alternative shapes/versions.
- No user accounts, backend persistence, or multi-user features — this is a
  self-contained simulator for practice purposes.
