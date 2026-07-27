import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { RotateCcw } from "lucide-react";

import { cn } from "@/lib/utils";
import { SEMESTERS } from "@/lib/semesters";
import { getModulesForSemester } from "@/lib/modules";
import {
  getExam,
  getExamAttempt,
  resetExamAttempt,
  saveExamAttempt,
  type ExamAttemptState,
} from "@/lib/exams";
import {
  computeScore,
  formatDurationHuman,
  getQuestionStatus,
  type QuestionStatus,
} from "@/lib/exam-scoring";

export const Route = createFileRoute(
  "/semestres/$semesterId/module/$moduleId/examens/$examId/resultats/",
)({
  head: ({ params }) => ({
    meta: [
      { title: `Résultats ${params.examId} — MedLearn` },
      { name: "description", content: "Résultats et correction de l'examen." },
      { property: "og:title", content: `Résultats ${params.examId} — MedLearn` },
      { property: "og:description", content: "Résultats et correction de l'examen." },
    ],
  }),
  component: ResultsOverview,
});

const STATUS_STYLES: Record<QuestionStatus, string> = {
  correct: "border-emerald-500/60 bg-emerald-500/15 text-emerald-500",
  wrong: "border-rose-500/60 bg-rose-500/15 text-rose-500",
  partial: "border-amber-500/60 bg-amber-500/15 text-amber-500",
  unanswered: "border-glass-border bg-background/40 text-muted-foreground",
};

function ResultsOverview() {
  const { semesterId, moduleId, examId } = Route.useParams();
  const navigate = useNavigate();
  const exam = useMemo(() => getExam(moduleId, examId), [moduleId, examId]);
  const semester = SEMESTERS.find((s) => s.id === semesterId);
  const semesterName = semester?.name ?? `Semestre ${semesterId.replace(/^s/i, "")}`;
  const module = getModulesForSemester(semesterId).find((m) => m.id === moduleId);
  const moduleTitle = module?.title ?? moduleId;

  const [attempt, setAttempt] = useState<ExamAttemptState | null>(null);

  useEffect(() => {
    if (!exam) return;
    const saved = getExamAttempt(exam.id);
    if (!saved || !saved.finishedAt) {
      navigate({
        to: "/semestres/$semesterId/module/$moduleId/examens/$examId",
        params: { semesterId, moduleId, examId: exam.id },
        replace: true,
      });
      return;
    }
    setAttempt(saved);
  }, [exam, navigate, semesterId, moduleId]);

  if (!exam) {
    return (
      <main className="w-full px-5 pb-24 pt-32">
        <div className="mx-auto max-w-2xl rounded-2xl border border-glass-border bg-card/60 p-10 text-center">
          <h1 className="text-lg font-semibold text-foreground">Examen introuvable</h1>
          <Link
            to="/semestres/$semesterId/module/$moduleId"
            params={{ semesterId, moduleId }}
            className="mt-4 inline-block text-sm text-primary"
          >
            Retour au module
          </Link>
        </div>
      </main>
    );
  }
  if (!attempt) return null;

  const score = computeScore(exam.questions, attempt.answers);
  const pct = Math.round((score.correct / score.total) * 100);
  const elapsedMs = (attempt.finishedAt ?? Date.now()) - attempt.startedAt;

  const retake = () => {
    resetExamAttempt(exam.id);
    const fresh: ExamAttemptState = {
      examId: exam.id,
      startedAt: Date.now(),
      finishedAt: null,
      currentQuestionId: exam.questions[0].id,
      answers: {},
    };
    saveExamAttempt(fresh);
    navigate({
      to: "/semestres/$semesterId/module/$moduleId/examens/$examId",
      params: { semesterId, moduleId, examId: exam.id },
    });
  };

  return (
    <main className="relative w-full px-4 pb-24 pt-28 sm:px-6 sm:pt-32 lg:px-8">
      <div className="mx-auto w-full max-w-5xl">
        <nav aria-label="Fil d'Ariane" className="text-xs text-muted-foreground">
          <ol className="flex flex-wrap items-center gap-1.5">
            <li><Link to="/dashboard" className="hover:text-primary">Dashboard</Link></li>
            <li aria-hidden>›</li>
            <li><Link to="/semestres" className="hover:text-primary">Semestres</Link></li>
            <li aria-hidden>›</li>
            <li>
              <Link to="/semestres/$semesterId" params={{ semesterId }} className="hover:text-primary">
                {semesterName}
              </Link>
            </li>
            <li aria-hidden>›</li>
            <li>
              <Link
                to="/semestres/$semesterId/module/$moduleId"
                params={{ semesterId, moduleId }}
                className="hover:text-primary"
              >
                {moduleTitle}
              </Link>
            </li>
            <li aria-hidden>›</li>
            <li className="text-foreground">{exam.title} — Résultats</li>
          </ol>
        </nav>

        <header className="mt-6">
          <h1 className="text-3xl font-semibold text-foreground sm:text-4xl">Résultats</h1>
          <p className="mt-2 text-sm text-muted-foreground sm:text-base">{exam.title}</p>
        </header>

        <section className="mt-8 rounded-2xl border border-glass-border bg-card/60 p-6 backdrop-blur-sm sm:p-8">
          <div className="grid gap-6 sm:grid-cols-3">
            <div>
              <p className="text-xs uppercase tracking-wide text-muted-foreground">Score</p>
              <p className="mt-1 text-3xl font-semibold text-foreground tabular-nums">
                {score.correct} <span className="text-muted-foreground">/ {score.total}</span>
              </p>
            </div>
            <div>
              <p className="text-xs uppercase tracking-wide text-muted-foreground">Pourcentage</p>
              <p className="mt-1 text-3xl font-semibold text-primary tabular-nums">{pct} %</p>
            </div>
            <div>
              <p className="text-xs uppercase tracking-wide text-muted-foreground">Temps utilisé</p>
              <p className="mt-1 text-3xl font-semibold text-foreground tabular-nums">
                {formatDurationHuman(elapsedMs)}
              </p>
            </div>
          </div>
          <div className="mt-6">
            <button
              type="button"
              onClick={retake}
              className="inline-flex items-center gap-2 rounded-full border border-glass-border bg-background/40 px-4 py-2 text-sm text-foreground hover:border-primary/40 hover:text-primary"
            >
              <RotateCcw className="size-4" /> Recommencer l'examen
            </button>
          </div>
        </section>

        <section className="mt-10">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="text-xl font-semibold text-foreground">Vue d'ensemble</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Cliquez sur une question pour voir la correction détaillée.
              </p>
            </div>
            <ul className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
              <li className="flex items-center gap-1.5">
                <span className="size-3 rounded-sm border border-emerald-500/60 bg-emerald-500/40" /> Correcte
              </li>
              <li className="flex items-center gap-1.5">
                <span className="size-3 rounded-sm border border-amber-500/60 bg-amber-500/40" /> Partielle
              </li>
              <li className="flex items-center gap-1.5">
                <span className="size-3 rounded-sm border border-rose-500/60 bg-rose-500/40" /> Incorrecte
              </li>
              <li className="flex items-center gap-1.5">
                <span className="size-3 rounded-sm border border-glass-border bg-background/60" /> Sans réponse
              </li>
            </ul>
          </div>

          <div className="mt-6 grid grid-cols-6 gap-2 sm:grid-cols-8 md:grid-cols-10">
            {exam.questions.map((q, i) => {
              const status = getQuestionStatus(q, attempt.answers[q.id] ?? []);
              return (
                <Link
                  key={q.id}
                  to="/semestres/$semesterId/module/$moduleId/examens/$examId/resultats/$questionId"
                  params={{ semesterId, moduleId, examId: exam.id, questionId: q.id }}
                  className={cn(
                    "aspect-square rounded-md border text-xs font-semibold tabular-nums transition-transform hover:-translate-y-0.5 flex items-center justify-center",
                    STATUS_STYLES[status],
                  )}
                  aria-label={`Question ${i + 1} — ${status}`}
                >
                  Q{i + 1}
                </Link>
              );
            })}
          </div>
        </section>
      </div>
    </main>
  );
}