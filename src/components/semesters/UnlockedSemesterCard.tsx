import { Link } from "@tanstack/react-router";
import { Sparkles } from "lucide-react";

import { HeartbeatProgress } from "@/components/semesters/HeartbeatProgress";
import { cn } from "@/lib/utils";
import type { Semester } from "@/lib/semesters";

export function UnlockedSemesterCard({
  semester,
  className,
}: {
  semester: Semester;
  className?: string;
}) {
  const progress = semester.progress ?? 0;
  const completed = semester.accessState === "unlocked_completed" || progress >= 100;
  const label = completed ? "Revoir" : progress > 0 ? "Continuer" : "Commencer";

  return (
    <Link
      to="/semestres/$semesterId"
      params={{ semesterId: semester.id }}
      aria-label={`${semester.name} — ${label}`}
      className={cn(
        "group relative flex h-full w-full cursor-pointer flex-col overflow-hidden rounded-2xl border border-glass-border bg-card text-left transition-all duration-300",
        "hover:-translate-y-1 hover:border-primary/50 hover:shadow-[0_18px_50px_-28px_color-mix(in_oklab,var(--primary)_55%,transparent)]",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        completed &&
          "border-primary/40 shadow-[0_0_0_1px_color-mix(in_oklab,var(--primary)_35%,transparent),0_18px_50px_-28px_color-mix(in_oklab,var(--primary)_55%,transparent)]",
        className,
      )}
    >
      <div className="pointer-events-none relative aspect-[4/3] w-full overflow-hidden bg-secondary/60">
        {semester.image ? (
          <img
            src={semester.image}
            alt={`Illustration du ${semester.name}`}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center transition-transform duration-500 group-hover:scale-[1.03]">
            <div
              aria-hidden
              className="pointer-events-none absolute inset-0 opacity-70"
              style={{
                background:
                  "radial-gradient(120% 80% at 50% 20%, color-mix(in oklab, var(--primary) 22%, transparent), transparent 60%)",
              }}
            />
            <span className="relative font-display text-5xl font-semibold text-foreground/80">
              S{semester.order}
            </span>
          </div>
        )}
        {completed && (
          <span className="absolute right-3 top-3 inline-flex items-center gap-1.5 rounded-full border border-primary/40 bg-background/70 px-2.5 py-1 text-[11px] text-primary backdrop-blur">
            <Sparkles className="size-3" strokeWidth={2} aria-hidden />
            Semestre maîtrisé
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-3 p-5">
        <div>
          <h3 className="text-base font-semibold text-foreground">{semester.name}</h3>
          <p className="mt-1 text-xs text-muted-foreground">
            {semester.modulesCount != null
              ? `${semester.modulesCount} modules`
              : "Modules à définir"}
            {" · "}
            {semester.coursesCount != null ? `${semester.coursesCount} cours` : "Cours à définir"}
          </p>
        </div>

        <HeartbeatProgress value={progress} />

        <div className="mt-auto flex items-center justify-between pt-1">
          <span className="text-xs text-muted-foreground">
            {completed ? "Terminé" : progress > 0 ? "En cours" : "Non commencé"}
          </span>
          <span className="text-xs font-medium text-primary transition-transform duration-300 group-hover:translate-x-0.5">
            {label} →
          </span>
        </div>
      </div>
    </Link>
  );
}