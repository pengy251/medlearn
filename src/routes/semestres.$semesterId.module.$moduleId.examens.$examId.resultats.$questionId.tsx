import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, ListChecks } from "lucide-react";

import { SEMESTERS } from "@/lib/semesters";
import { getModulesForSemester } from "@/lib/modules";
import { getExamAttempt, type ExamAttemptState } from "@/lib/exams";
import { useStudentExam } from "@/lib/student-content";
import { ReviewQuestion } from "@/components/exams/ExamReview";

export const Route = createFileRoute(
  "/semestres/$semesterId/module/$moduleId/examens/$examId/resultats/$questionId",
)({
  head: ({ params }) => ({
    meta: [
      { title: `Correction — ${params.examId} — MedLearn` },
      { name: "description", content: "Correction détaillée d'une question d'examen." },
      { property: "og:title", content: `Correction — ${params.examId} — MedLearn` },
      { property: "og:description", content: "Correction détaillée d'une question d'examen." },
    ],
  }),
  component: CorrectedQuestion,
});

function CorrectedQuestion() {
  const { semesterId, moduleId, examId, questionId } = Route.useParams();
  const navigate = useNavigate();
  const exam = useStudentExam(semesterId, moduleId, examId);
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

  const index = exam.questions.findIndex((q) => q.id === questionId);
  if (index < 0) {
    return (
      <main className="w-full px-5 pb-24 pt-32">
        <div className="mx-auto max-w-2xl rounded-2xl border border-glass-border bg-card/60 p-10 text-center">
          <h1 className="text-lg font-semibold text-foreground">Question introuvable</h1>
          <Link
            to="/semestres/$semesterId/module/$moduleId/examens/$examId/resultats"
            params={{ semesterId, moduleId, examId: exam.id }}
            className="mt-4 inline-block text-sm text-primary"
          >
            Retour aux résultats
          </Link>
        </div>
      </main>
    );
  }

  const question = exam.questions[index];
  const prev = index > 0 ? exam.questions[index - 1] : null;
  const next = index < exam.questions.length - 1 ? exam.questions[index + 1] : null;

  return (
    <main className="relative w-full px-4 pb-24 pt-28 sm:px-6 sm:pt-32 lg:px-8">
      <div className="mx-auto w-full max-w-4xl">
        <nav aria-label="Fil d'Ariane" className="text-xs text-muted-foreground">
          <ol className="flex flex-wrap items-center gap-1.5">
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
            <li>
              <Link
                to="/semestres/$semesterId/module/$moduleId/examens/$examId/resultats"
                params={{ semesterId, moduleId, examId: exam.id }}
                className="hover:text-primary"
              >
                Résultats
              </Link>
            </li>
            <li aria-hidden>›</li>
            <li className="text-foreground">Question {index + 1}</li>
          </ol>
        </nav>

        <header className="mt-6">
          <p className="text-sm text-muted-foreground">{exam.title}</p>
          <h1 className="mt-1 text-3xl font-semibold text-foreground sm:text-4xl">
            Question {index + 1} sur {exam.questions.length}
          </h1>
        </header>

        <div className="mt-8">
          <ReviewQuestion question={question} index={index} selected={attempt.answers[question.id] ?? []} />
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
          {prev ? (
            <Link
              to="/semestres/$semesterId/module/$moduleId/examens/$examId/resultats/$questionId"
              params={{ semesterId, moduleId, examId: exam.id, questionId: prev.id }}
              className="inline-flex items-center gap-2 rounded-full border border-glass-border bg-card px-4 py-2 text-sm text-foreground hover:border-primary/40 hover:text-primary"
            >
              <ChevronLeft className="size-4" /> Question précédente
            </Link>
          ) : <span />}

          <Link
            to="/semestres/$semesterId/module/$moduleId/examens/$examId/resultats"
            params={{ semesterId, moduleId, examId: exam.id }}
            className="inline-flex items-center gap-2 rounded-full border border-glass-border bg-background/40 px-4 py-2 text-sm text-foreground hover:border-primary/40 hover:text-primary"
          >
            <ListChecks className="size-4" /> Retour aux résultats
          </Link>

          {next ? (
            <Link
              to="/semestres/$semesterId/module/$moduleId/examens/$examId/resultats/$questionId"
              params={{ semesterId, moduleId, examId: exam.id, questionId: next.id }}
              className="inline-flex items-center gap-2 rounded-full border border-glass-border bg-card px-4 py-2 text-sm text-foreground hover:border-primary/40 hover:text-primary"
            >
              Question suivante <ChevronRight className="size-4" />
            </Link>
          ) : <span />}
        </div>
      </div>
    </main>
  );
}