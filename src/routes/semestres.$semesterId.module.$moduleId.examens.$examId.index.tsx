import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Check, ChevronLeft, ChevronRight, Clock, Image as ImageIcon } from "lucide-react";

import { NotFoundPanel, notFoundLinkCls } from "@/components/NotFoundPanel";
import { cn } from "@/lib/utils";
import { getExamAttempt, saveExamAttempt, type ExamAttemptState } from "@/lib/exams";
import { useStudentExam, useStudentModule, useStudentSemester } from "@/lib/student-content";
import type { QcmQuestion } from "@/lib/qcm";
import { SimpleImageModal } from "@/components/exams/ExamReview";

export const Route = createFileRoute("/semestres/$semesterId/module/$moduleId/examens/$examId/")({
  head: ({ params }) => ({
    meta: [
      { title: `Examen ${params.examId} — MedLearn` },
      { name: "description", content: "Simulation complète d'examen." },
      { property: "og:title", content: `Examen ${params.examId} — MedLearn` },
      { property: "og:description", content: "Simulation complète d'examen." },
    ],
  }),
  component: ExamPage,
});

function ExamPage() {
  const { semesterId, moduleId, examId } = Route.useParams();
  const navigate = useNavigate();
  const exam = useStudentExam(semesterId, moduleId, examId);
  const semester = useStudentSemester(semesterId);
  const semesterName = semester?.name ?? `Semestre ${semesterId.replace(/^s/i, "")}`;
  const module = useStudentModule(semesterId, moduleId);
  const moduleTitle = module?.title ?? moduleId;

  const [attempt, setAttempt] = useState<ExamAttemptState | null>(null);
  const [currentId, setCurrentId] = useState<string>("");
  const [answers, setAnswers] = useState<Record<string, string[]>>({});
  const [now, setNow] = useState<number>(() => Date.now());
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [imageIndex, setImageIndex] = useState<number | null>(null);

  // Load or create attempt
  useEffect(() => {
    if (!exam || exam.questions.length === 0) return;
    const saved = getExamAttempt(exam.id);
    if (saved && saved.finishedAt) {
      navigate({
        to: "/semestres/$semesterId/module/$moduleId/examens/$examId/resultats",
        params: { semesterId, moduleId, examId: exam.id },
        replace: true,
      });
      return;
    }
    if (saved) {
      setAttempt(saved);
      setCurrentId(saved.currentQuestionId || exam.questions[0].id);
      setAnswers(saved.answers || {});
    } else {
      const fresh: ExamAttemptState = {
        examId: exam.id,
        startedAt: Date.now(),
        finishedAt: null,
        currentQuestionId: exam.questions[0].id,
        answers: {},
      };
      saveExamAttempt(fresh);
      setAttempt(fresh);
      setCurrentId(fresh.currentQuestionId);
      setAnswers({});
    }
  }, [exam, navigate, semesterId, moduleId]);

  // Timer tick
  useEffect(() => {
    if (!attempt || attempt.finishedAt) return;
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, [attempt]);

  const persist = useCallback(
    (patch: Partial<ExamAttemptState>) => {
      setAttempt((prev) => {
        if (!prev) return prev;
        const next = { ...prev, ...patch };
        saveExamAttempt(next);
        return next;
      });
    },
    [],
  );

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

  if (exam.questions.length === 0) {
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

  if (!attempt) return null;

  const finished = attempt.finishedAt !== null;

  const question = exam.questions.find((q) => q.id === currentId) ?? exam.questions[0];
  const index = exam.questions.findIndex((q) => q.id === question.id);

  const goTo = (id: string) => {
    setCurrentId(id);
    persist({ currentQuestionId: id });
  };
  const toggle = (propId: string) => {
    if (finished) return;
    const current = answers[question.id] ?? [];
    let next: string[];
    if (question.type === "single") next = [propId];
    else next = current.includes(propId) ? current.filter((x) => x !== propId) : [...current, propId];
    const nextMap = { ...answers, [question.id]: next };
    setAnswers(nextMap);
    persist({ answers: nextMap });
  };

  const finish = () => {
    const next: ExamAttemptState = { ...attempt, finishedAt: Date.now() };
    saveExamAttempt(next);
    setConfirmOpen(false);
    navigate({
      to: "/semestres/$semesterId/module/$moduleId/examens/$examId/resultats",
      params: { semesterId, moduleId, examId: exam.id },
    });
  };

  // Timer values — 1h duration; when negative, count upward as elapsed overtime.
  const totalSec = 60 * 60;
  const endMs = attempt.startedAt + totalSec * 1000;
  const remainingMs = endMs - now;
  const overtime = remainingMs <= 0;

  if (finished) return null;

  return (
    <main className="relative w-full px-4 pb-24 pt-28 sm:px-6 sm:pt-32 lg:px-8">
      <div className="mx-auto w-full max-w-6xl">
        <nav aria-label="Fil d'Ariane" className="text-xs text-muted-foreground">
          <ol className="flex flex-wrap items-center gap-1.5">
            <li><Link to="/dashboard" className="hover:text-primary">Dashboard</Link></li>
            <li aria-hidden>›</li>
            <li><Link to="/semestres" className="hover:text-primary">Semestres</Link></li>
            <li aria-hidden>›</li>
            <li><Link to="/semestres/$semesterId" params={{ semesterId }} className="hover:text-primary">{semesterName}</Link></li>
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

        <header className="mt-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-3xl font-semibold text-foreground sm:text-4xl">{exam.title}</h1>
            <p className="mt-2 text-sm text-muted-foreground sm:text-base">
              {finished ? "Correction de l'examen." : "Simulation complète d'examen."}
            </p>
          </div>

          <div
              className={cn(
                "inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium tabular-nums",
                overtime
                  ? "border-amber-500/40 bg-amber-500/10 text-amber-500"
                  : "border-glass-border bg-card text-foreground",
              )}
              aria-live="polite"
            >
              <Clock className="size-4" aria-hidden />
              {overtime ? (
                <span>Temps écoulé +{formatDuration(-remainingMs, true)}</span>
              ) : (
                <span>Temps restant: {formatDuration(remainingMs)}</span>
              )}
          </div>
        </header>

        <div className="mt-8">
          <QuestionPanel
              question={question}
              selected={answers[question.id] ?? []}
              onToggle={toggle}
              index={index}
              total={exam.questions.length}
              onPrev={index > 0 ? () => goTo(exam.questions[index - 1].id) : undefined}
              onNext={index < exam.questions.length - 1 ? () => goTo(exam.questions[index + 1].id) : undefined}
              onOpenImage={() => setImageIndex(0)}
              onFinish={() => setConfirmOpen(true)}
          />
        </div>
      </div>

      {confirmOpen && (
        <ConfirmDialog
          answered={Object.values(answers).filter((v) => v.length > 0).length}
          total={exam.questions.length}
          onCancel={() => setConfirmOpen(false)}
          onConfirm={finish}
        />
      )}

      {imageIndex !== null && question.images.length > 0 && (
        <SimpleImageModal
          images={question.images}
          index={imageIndex}
          onIndexChange={setImageIndex}
          onClose={() => setImageIndex(null)}
        />
      )}
    </main>
  );
}

function QuestionPanel({
  question,
  selected,
  onToggle,
  index,
  total,
  onPrev,
  onNext,
  onOpenImage,
  onFinish,
}: {
  question: QcmQuestion;
  selected: string[];
  onToggle: (id: string) => void;
  index: number;
  total: number;
  onPrev?: () => void;
  onNext?: () => void;
  onOpenImage: () => void;
  onFinish: () => void;
}) {
  return (
    <div>
      <article className="rounded-2xl border border-glass-border bg-card/60 p-6 backdrop-blur-sm sm:p-8">
        <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
          <span className="rounded-full bg-primary/10 px-2.5 py-1 font-medium text-primary">
            Question {index + 1} / {total}
          </span>
          <span className="rounded-full border border-glass-border px-2.5 py-1">
            {question.type === "single" ? "Réponse unique" : "Une ou plusieurs réponses"}
          </span>
        </div>

        <p className="mt-5 text-base leading-relaxed text-foreground sm:text-lg">{question.text}</p>

        {question.images.length > 0 && (
          <button
            type="button"
            onClick={onOpenImage}
            className="mt-4 inline-flex items-center gap-2 rounded-full border border-glass-border bg-background/40 px-3.5 py-1.5 text-xs text-foreground hover:border-primary/40 hover:text-primary"
          >
            <ImageIcon className="size-3.5" /> Ouvrir l'image
          </button>
        )}

        <ul className="mt-6 flex flex-col gap-2.5">
          {question.propositions.map((p) => {
            const isChecked = selected.includes(p.id);
            return (
              <li key={p.id}>
                <button
                  type="button"
                  onClick={() => onToggle(p.id)}
                  aria-pressed={isChecked}
                  className={cn(
                    "group flex w-full items-start gap-3 rounded-xl border px-4 py-3 text-left transition-all",
                    isChecked
                      ? "border-primary/60 bg-primary/10"
                      : "border-glass-border bg-background/30 hover:border-primary/30",
                  )}
                >
                  <span
                    className={cn(
                      "mt-0.5 flex size-6 shrink-0 items-center justify-center border text-xs font-semibold",
                      question.type === "single" ? "rounded-full" : "rounded-md",
                      isChecked
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-glass-border text-muted-foreground",
                    )}
                    aria-hidden
                  >
                    {isChecked ? <Check className="size-3.5" /> : p.label}
                  </span>
                  <span className="flex-1 text-sm text-foreground">{p.text}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </article>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          disabled={!onPrev}
          onClick={onPrev}
          className="inline-flex items-center gap-2 rounded-full border border-glass-border bg-card px-4 py-2 text-sm text-foreground hover:border-primary/40 hover:text-primary disabled:opacity-40"
        >
          <ChevronLeft className="size-4" /> Précédente
        </button>
        <button
          type="button"
          onClick={onFinish}
          className="inline-flex h-10 items-center rounded-full bg-primary px-5 text-sm font-medium text-primary-foreground transition-transform hover:-translate-y-0.5"
        >
          Terminer l'examen
        </button>
        <button
          type="button"
          disabled={!onNext}
          onClick={onNext}
          className="inline-flex items-center gap-2 rounded-full border border-glass-border bg-card px-4 py-2 text-sm text-foreground hover:border-primary/40 hover:text-primary disabled:opacity-40"
        >
          Suivante <ChevronRight className="size-4" />
        </button>
      </div>
    </div>
  );
}

function ConfirmDialog({
  answered,
  total,
  onCancel,
  onConfirm,
}: {
  answered: number;
  total: number;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-background/70 backdrop-blur-sm" onClick={onCancel} />
      <div role="dialog" aria-modal className="relative w-full max-w-md rounded-2xl border border-glass-border bg-card p-6 shadow-2xl">
        <h2 className="text-lg font-semibold text-foreground">Terminer l'examen ?</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Vous avez répondu à {answered} question{answered > 1 ? "s" : ""} sur {total}. Vous ne pourrez plus modifier vos réponses.
        </p>
        <div className="mt-6 flex justify-end gap-2">
          <button
            type="button"
            onClick={onCancel}
            className="inline-flex h-10 items-center rounded-full border border-glass-border bg-background/40 px-4 text-sm text-foreground hover:border-primary/40 hover:text-primary"
          >
            Continuer l'examen
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="inline-flex h-10 items-center rounded-full bg-primary px-5 text-sm font-medium text-primary-foreground hover:-translate-y-0.5 transition-transform"
          >
            Terminer
          </button>
        </div>
      </div>
    </div>
  );
}

function formatDuration(ms: number, alwaysPositive = false) {
  const abs = Math.max(0, Math.floor((alwaysPositive ? Math.abs(ms) : ms) / 1000));
  const h = Math.floor(abs / 3600);
  const m = Math.floor((abs % 3600) / 60);
  const s = abs % 60;
  const pad = (n: number) => n.toString().padStart(2, "0");
  return h > 0 ? `${pad(h)}:${pad(m)}:${pad(s)}` : `${pad(m)}:${pad(s)}`;
}