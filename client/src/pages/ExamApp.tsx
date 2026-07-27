import { useEffect, useState } from "react";
import { JsonLoader } from "@/components/exam/JsonLoader";
import { ExamInstructions } from "@/components/exam/ExamInstructions";
import { ExamRunner } from "@/components/exam/ExamRunner";
import { ResultSummary } from "@/components/exam/ResultSummary";
import { ReviewMode } from "@/components/exam/ReviewMode";
import { scoreExam } from "@/lib/exam/scoreExam";
import {
  clearExamData,
  clearSession,
  loadExamData,
  loadSession,
  saveExamData,
} from "@/lib/exam/storage";
import type { ExamData, ExamResult, ExamSessionState } from "@/lib/exam/types";

type Stage = "load" | "instructions" | "running" | "result" | "review";

export default function ExamApp() {
  const [stage, setStage] = useState<Stage>("load");
  const [exam, setExam] = useState<ExamData | null>(null);
  const [session, setSession] = useState<ExamSessionState | null>(null);
  const [result, setResult] = useState<ExamResult | null>(null);

  // On first mount, attempt to resume an in-progress or just-finished exam
  // from browser storage (e.g. after an accidental refresh) instead of
  // forcing the candidate back to the JSON import screen.
  useEffect(() => {
    const savedExam = loadExamData();
    if (!savedExam) return;

    const savedSession = loadSession(savedExam.exam.examId);
    setExam(savedExam);

    if (!savedSession) {
      setStage("instructions");
      return;
    }

    if (savedSession.submitted) {
      setSession(savedSession);
      const timeTakenSeconds = Math.max(
        0,
        Math.round(
          ((savedSession.submittedAt ?? Date.now()) - savedSession.startedAt) / 1000
        )
      );
      setResult(scoreExam(savedExam, savedSession.responses, timeTakenSeconds));
      setStage("result");
    } else {
      setStage("running");
    }
    // Run only once on mount.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleExamLoaded = (data: ExamData) => {
    saveExamData(data);
    setExam(data);
    setStage("instructions");
  };


  const handleStart = () => {
    setStage("running");
  };

  const handleSubmitted = (finalSession: ExamSessionState) => {
    if (!exam) return;
    setSession(finalSession);
    const timeTakenSeconds = Math.max(
      0,
      Math.round(((finalSession.submittedAt ?? Date.now()) - finalSession.startedAt) / 1000)
    );
    const computed = scoreExam(exam, finalSession.responses, timeTakenSeconds);
    setResult(computed);
    setStage("result");
  };

  const handleRestart = () => {
    if (exam) {
      clearSession(exam.exam.examId);
    }
    clearExamData();
    setExam(null);
    setSession(null);
    setResult(null);
    setStage("load");
  };

  if (stage === "load" || !exam) {
    return <JsonLoader onValid={handleExamLoaded} />;
  }

  if (stage === "instructions") {
    return <ExamInstructions exam={exam} onStart={handleStart} onBack={handleRestart} />;
  }

  if (stage === "running") {
    return <ExamRunner exam={exam} onSubmit={handleSubmitted} />;
  }

  if (stage === "result" && result) {
    return (
      <ResultSummary
        exam={exam}
        result={result}
        onEnterReview={() => setStage("review")}
        onRestart={handleRestart}
      />
    );
  }

  if (stage === "review" && session) {
    return (
      <ReviewMode exam={exam} session={session} onBackToResults={() => setStage("result")} />
    );
  }

  return <JsonLoader onValid={handleExamLoaded} />;
}
