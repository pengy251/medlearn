import { Link } from "@tanstack/react-router";
import { Clock, FileText, GraduationCap } from "lucide-react";

import { cn } from "@/lib/utils";
import type { Exam } from "@/lib/exams";

export function ExamCard({
  exam,
  semesterId,
  className,
}: {
  exam: Exam;
  semesterId: string;
  className?: string;
}) {
  const typeLabel = exam.sessionType === "normale" ? "Session normale" : "Session de rattrapage";
  const durationLabel =
    exam.durationMinutes >= 60
      ? `${Math.floor(exam.durationMinutes / 60)} h${exam.durationMinutes % 60 ? ` ${exam.durationMinutes % 60}` : ""}`
      : `${exam.durationMinutes} min`;

  return (
    <Link
      to="/semestres/$semesterId/module/$moduleId/examens/$examId"
      params={{ semesterId, moduleId: exam.moduleId, examId: exam.id }}
      aria-label={`${exam.title} — commencer`}
      className={cn(
        "group relative flex h-full w-full flex-col overflow-hidden rounded-2xl border border-glass-border bg-card text-left transition-all duration-300",
        "hover:-translate-y-[3px] hover:border-primary/50 hover:shadow-[0_18px_50px_-28px_color-mix(in_oklab,var(--primary)_55%,transparent)]",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        className,
      )}
    >
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-secondary/60">
        <div
          aria-hidden
          className="absolute inset-0 opacity-70"
          style={{
            background:
              "radial-gradient(120% 80% at 50% 20%, color-mix(in oklab, var(--primary) 20%, transparent), transparent 60%)",
          }}
        />
        <div className="relative flex h-full w-full items-center justify-center transition-transform duration-500 group-hover:scale-[1.02]">
          <GraduationCap className="size-14 text-foreground/70" strokeWidth={1.5} aria-hidden />
        </div>
        <span className="absolute right-3 top-3 inline-flex items-center gap-1.5 rounded-full border border-glass-border bg-background/70 px-2.5 py-1 text-[11px] text-foreground backdrop-blur">
          {exam.year}
        </span>
      </div>

      <div className="flex flex-1 flex-col gap-4 p-5">
        <div>
          <p className="text-[11px] uppercase tracking-wide text-muted-foreground">{typeLabel}</p>
          <h3 className="mt-1 text-base font-semibold text-foreground">{exam.title}</h3>
        </div>

        <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1.5">
            <FileText className="size-3.5" aria-hidden />
            {exam.questionsCount} questions
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Clock className="size-3.5" aria-hidden />
            {durationLabel}
          </span>
        </div>

        <div className="mt-auto flex items-center justify-between pt-1">
          <span className="text-xs text-muted-foreground">Simulation d'examen</span>
          <span className="text-xs font-medium text-primary transition-transform duration-300 group-hover:translate-x-0.5">
            Commencer →
          </span>
        </div>
      </div>
    </Link>
  );
}