import { createFileRoute, Link } from "@tanstack/react-router";
import { useCallback, useMemo, useState } from "react";
import { RotateCcw } from "lucide-react";

import { NotFoundPanel, notFoundLinkCls } from "@/components/NotFoundPanel";
import { QcmView, type QcmGroup } from "@/components/course/QcmView";
import { QcmResetModal } from "@/components/module/QcmResetModal";
import {
  createExamStorage,
  getExamCursor,
  resetExamProgress,
  saveExamCursor,
} from "@/lib/exam-progress";
import { useStudentExam, useStudentModule, useStudentSemester } from "@/lib/student-content";

export const Route = createFileRoute("/semestres/$semesterId/module/$moduleId/examens/$examId/")({
  head: ({ params }) => ({
    meta: [
      { title: `Examen ${params.examId} — MedLearn` },
      { name: "description", content: "Entraînement question par question sur un examen complet." },
      { property: "og:title", content: `Examen ${params.examId} — MedLearn` },
      {
        property: "og:description",
        content: "Entraînement question par question sur un examen complet.",
      },
    ],
  }),
  component: ExamPage,
});

function ExamPage() {
  const { semesterId, moduleId, examId } = Route.useParams();
  const exam = useStudentExam(semesterId, moduleId, examId);
  const semester = useStudentSemester(semesterId);
  const semesterName = semester?.name ?? `Semestre ${semesterId.replace(/^s/i, "")}`;
  const module = useStudentModule(semesterId, moduleId);
  const moduleTitle = module?.title ?? moduleId;

  const [resetOpen, setResetOpen] = useState(false);
  const [nonce, setNonce] = useState(0);

  const questions = exam?.questions ?? [];
  const storage = useMemo(() => createExamStorage(examId), [examId]);
  const groups = useMemo<QcmGroup[]>(
    () => (exam ? [{ id: exam.id, label: exam.title, questions: exam.questions }] : []),
    [exam],
  );
  const initialQuestionId = useMemo(() => {
    const saved = getExamCursor(examId);
    if (saved && questions.some((q) => q.id === saved)) return saved;
    return questions[0]?.id ?? "";
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [examId, questions, nonce]);

  const onQuestionChange = useCallback((id: string) => saveExamCursor(examId, id), [examId]);

  if (!exam) {
    return (
      <NotFoundPanel
        typeLabel="Examen complet"
        action={
          <Link
            to="/semestres/$semesterId/module/$moduleId"
            params={{ semesterId, moduleId }}
            className={notFoundLinkCls}
          >
            Retour au module
          </Link>
        }
      />
    );
  }

  if (questions.length === 0) {
    return (
      <NotFoundPanel
        typeLabel="Examen complet"
        detail="Cet examen ne contient encore aucune question publiée."
        action={
          <Link
            to="/semestres/$semesterId/module/$moduleId"
            params={{ semesterId, moduleId }}
            className={notFoundLinkCls}
          >
            Retour au module
          </Link>
        }
      />
    );
  }

  return (
    <main className="relative w-full px-4 pb-24 pt-28 sm:px-6 sm:pt-32 lg:px-8">
      <div className="mx-auto w-full max-w-5xl">
        <nav aria-label="Fil d'Ariane" className="text-xs text-muted-foreground">
          <ol className="flex flex-wrap items-center gap-1.5">
            <li>
              <Link to="/dashboard" className="hover:text-primary">
                Dashboard
              </Link>
            </li>
            <li aria-hidden>›</li>
            <li>
              <Link to="/semestres" className="hover:text-primary">
                Semestres
              </Link>
            </li>
            <li aria-hidden>›</li>
            <li>
              <Link
                to="/semestres/$semesterId"
                params={{ semesterId }}
                className="hover:text-primary"
              >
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
            <li className="text-foreground">{exam.title}</li>
          </ol>
        </nav>

        <header className="mt-6">
          <h1 className="text-3xl font-semibold text-foreground sm:text-4xl">{exam.title}</h1>
          <p className="mt-2 text-sm text-muted-foreground sm:text-base">
            Entraînement question par question : validez chaque question pour voir la correction.
          </p>
        </header>

        <div className="mt-8">
          <QcmView
            key={`${examId}-${nonce}`}
            groups={groups}
            allQuestions={questions}
            initialQuestionId={initialQuestionId}
            onQuestionChange={onQuestionChange}
            storage={storage}
            extraActions={
              <button
                type="button"
                onClick={() => setResetOpen(true)}
                className="inline-flex items-center gap-2 rounded-full border border-glass-border bg-card px-3.5 py-2 text-sm text-foreground transition-colors hover:border-primary/40 hover:text-primary"
              >
                <RotateCcw className="size-4" />
                Recommencer l'examen
              </button>
            }
          />
        </div>
      </div>

      <QcmResetModal
        open={resetOpen}
        message="Recommencer cet examen ? Toutes vos réponses enregistrées seront effacées."
        onClose={() => setResetOpen(false)}
        onConfirm={() => {
          resetExamProgress(examId);
          setNonce((n) => n + 1);
        }}
      />
    </main>
  );
}
