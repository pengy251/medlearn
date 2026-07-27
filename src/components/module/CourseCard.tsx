import { Link } from "@tanstack/react-router";
import { BookText, ChevronDown, Layers, ListChecks, PlayCircle, RotateCcw, Sparkles } from "lucide-react";
import { useState } from "react";

import { cn } from "@/lib/utils";
import type { Course } from "@/lib/courses";
import { QcmResetModal } from "./QcmResetModal";
import { resetAllAnswersForCourse, resetSavedQuestionId } from "@/lib/qcm";

type Props = {
  course: Course;
  semesterId: string;
  moduleId: string;
  expanded: boolean;
  onToggle: () => void;
  /** Notifies the parent so QCM counters refresh after a reset. */
  onQcmReset?: () => void;
};

export function CourseCard({
  course,
  semesterId,
  moduleId,
  expanded,
  onToggle,
  onQcmReset,
}: Props) {
  const completed = course.status === "completed" || course.progress >= 100;
  const action = completed ? "Revoir" : course.progress > 0 ? "Continuer" : "Commencer";
  const statusLabel = completed ? "Cours maîtrisé" : course.progress > 0 ? "En cours" : "Non commencé";

  return (
    <article
      className={cn(
        "group relative flex h-full w-full min-w-0 flex-col overflow-hidden rounded-2xl border border-glass-border bg-card transition-all duration-300",
        "hover:-translate-y-[3px] hover:border-primary/50 hover:shadow-[0_18px_50px_-28px_color-mix(in_oklab,var(--primary)_55%,transparent)]",
        completed && "border-primary/40",
        expanded &&
          "border-primary/60 shadow-[0_0_0_1px_color-mix(in_oklab,var(--primary)_35%,transparent),0_24px_70px_-32px_color-mix(in_oklab,var(--primary)_55%,transparent)]",
      )}
    >
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={expanded}
        aria-controls={`course-hub-${course.id}`}
        className="flex w-full min-w-0 flex-col text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >

        <div className="relative aspect-[4/3] w-full overflow-hidden bg-secondary/60">
          {course.image ? (
            <img
              src={course.image}
              alt={`Illustration du cours ${course.title}`}
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.02]"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center transition-transform duration-500 group-hover:scale-[1.02]">
              <div
                aria-hidden
                className="absolute inset-0 opacity-70"
                style={{
                  background:
                    "radial-gradient(120% 80% at 50% 20%, color-mix(in oklab, var(--primary) 18%, transparent), transparent 60%)",
                }}
              />
              <span className="relative font-display text-3xl font-semibold text-foreground/70">
                {course.title.charAt(0)}
              </span>
            </div>
          )}
          {completed && (
            <span className="absolute right-3 top-3 inline-flex items-center gap-1.5 rounded-full border border-primary/40 bg-background/70 px-2.5 py-1 text-[11px] text-primary backdrop-blur">
              <Sparkles className="size-3" strokeWidth={2} aria-hidden />
              Maîtrisé
            </span>
          )}
        </div>

        <div className="flex min-w-0 flex-1 flex-col gap-3 p-5">
          <h4 className="break-words text-sm font-semibold text-foreground">{course.title}</h4>

          <div className="flex min-w-0 flex-col gap-1.5">
            <div className="h-1 w-full overflow-hidden rounded-full bg-secondary/60">
              <div
                className="h-full rounded-full bg-primary transition-[width] duration-700 ease-out"
                style={{ width: `${Math.max(0, Math.min(100, course.progress))}%` }}
              />
            </div>
            <span className="text-[11px] tabular-nums text-muted-foreground">
              {course.progress} %
            </span>
          </div>

          <div className="mt-auto flex min-w-0 flex-wrap items-center justify-between gap-2 pt-1">
            <span className="min-w-0 break-words text-xs text-muted-foreground">{statusLabel}</span>
            <span className="inline-flex shrink-0 items-center gap-1 text-xs font-medium text-primary">
              {expanded ? "Fermer" : action}
              <ChevronDown
                className={cn(
                  "size-3.5 shrink-0 transition-transform duration-300",
                  expanded && "rotate-180",
                )}
                aria-hidden
              />
            </span>
          </div>
        </div>

      </button>

      <ExpandedCourseHub
        course={course}
        semesterId={semesterId}
        moduleId={moduleId}
        expanded={expanded}
        onQcmReset={onQcmReset}
      />
    </article>
  );
}

function ExpandedCourseHub({
  course,
  semesterId,
  moduleId,
  expanded,
  onQcmReset,
}: {
  course: Course;
  semesterId: string;
  moduleId: string;
  expanded: boolean;
  onQcmReset?: () => void;
}) {
  const [resetOpen, setResetOpen] = useState(false);

  return (
    <div
      id={`course-hub-${course.id}`}
      className={cn(
        "grid transition-[grid-template-rows] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]",
        expanded ? "grid-rows-[1fr]" : "grid-rows-[0fr]",
      )}
    >
      <div className="min-w-0 overflow-hidden">
        <div
          className={cn(
            "@container w-full min-w-0 border-t border-glass-border/70 p-5",
            "transition-opacity duration-500",
            expanded ? "opacity-100" : "opacity-0",
          )}
        >
          <div className="grid w-full min-w-0 grid-cols-1 gap-3 @[26rem]:grid-cols-2">


            <LearningMethodButton
              to="/semestres/$semesterId/module/$moduleId/course/$courseId/resume"
              params={{ semesterId, moduleId, courseId: course.id }}
              icon={<BookText className="size-4" />}
              title="Résumé"
              meta={course.summaryAvailable ? "Disponible" : "Bientôt"}
              delay={0}
              expanded={expanded}
            />
            <LearningMethodButton
              to="/semestres/$semesterId/module/$moduleId/course/$courseId/flashcards"
              params={{ semesterId, moduleId, courseId: course.id }}
              icon={<Layers className="size-4" />}
              title="Flashcards"
              meta={course.flashcardsCount != null ? `${course.flashcardsCount} cartes` : "—"}
              delay={60}
              expanded={expanded}
            />
            <LearningMethodButton
              to="/semestres/$semesterId/module/$moduleId/course/$courseId/videos"
              params={{ semesterId, moduleId, courseId: course.id }}
              icon={<PlayCircle className="size-4" />}
              title="Vidéos"
              meta={course.videosCount != null ? `${course.videosCount} vidéos` : "—"}
              delay={120}
              expanded={expanded}
            />
            <LearningMethodButton
              to="/semestres/$semesterId/module/$moduleId/course/$courseId/qcm"
              params={{ semesterId, moduleId, courseId: course.id }}
              icon={<ListChecks className="size-4" />}
              title="QCM"
              meta={
                course.qcmTotal != null
                  ? `${course.qcmAnswered ?? 0} / ${course.qcmTotal} réponses`
                  : "—"
              }

              delay={180}
              expanded={expanded}
              trailing={
                <button
                  type="button"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    setResetOpen(true);
                  }}
                  aria-label="Remettre à zéro"
                  title="Remettre à zéro"
                  className="rounded-full p-1.5 text-muted-foreground transition-colors hover:bg-primary/10 hover:text-primary"
                >
                  <RotateCcw className="size-4" />
                </button>
              }
            />
          </div>
        </div>
      </div>

      <QcmResetModal
        open={resetOpen}
        onClose={() => setResetOpen(false)}
        onConfirm={() => {
          // Temporary local development persistence — replace with Supabase.
          resetAllAnswersForCourse(course.id);
          resetSavedQuestionId(course.id);
          onQcmReset?.();
        }}
      />
    </div>
  );
}

function LearningMethodButton({
  to,
  params,
  icon,
  title,
  meta,
  delay,
  expanded,
  trailing,
}: {
  to: string;
  params: Record<string, string>;
  icon: React.ReactNode;
  title: string;
  meta: string;
  delay: number;
  expanded: boolean;
  trailing?: React.ReactNode;
}) {
  return (
    <div
      className={cn(
        "group/lm flex w-full min-w-0 max-w-full items-center gap-2 rounded-xl border border-glass-border bg-background/40 p-3 transition-all duration-500",
        expanded ? "translate-y-0 opacity-100" : "translate-y-1 opacity-0",
      )}
      style={{ transitionDelay: expanded ? `${delay}ms` : "0ms" }}
    >
      <Link
        {...({ to, params } as any)}
        className="flex min-w-0 flex-1 items-center gap-3 focus-visible:outline-none"
      >
        <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-lg border border-glass-border bg-card text-primary transition-colors group-hover/lm:border-primary/50">
          {icon}
        </span>
        <span className="flex min-w-0 flex-1 flex-col">
          <span className="break-words text-sm font-medium text-foreground">{title}</span>
          <span className="break-words text-[11px] text-muted-foreground">{meta}</span>
        </span>
      </Link>
      {trailing ? <div className="shrink-0">{trailing}</div> : null}
    </div>

  );
}