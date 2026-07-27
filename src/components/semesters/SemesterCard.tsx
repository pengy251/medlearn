import { Lock } from "lucide-react";

import { cn } from "@/lib/utils";
import type { Semester } from "@/lib/semesters";

export function SemesterCard({
  semester,
  onOpen,
  className,
}: {
  semester: Semester;
  onOpen: (s: Semester) => void;
  className?: string;
}) {
  const locked =
    semester.accessState === "visitor_locked" || semester.accessState === "logged_in_locked";

  return (
    <button
      type="button"
      onClick={() => onOpen(semester)}
      aria-label={`${semester.name} — accès verrouillé, ouvrir les options`}
      className={cn(
        "group relative flex h-full w-full flex-col overflow-hidden rounded-2xl border border-glass-border bg-card text-left transition-all duration-300",
        "hover:-translate-y-1 hover:border-primary/50 hover:shadow-[0_18px_50px_-28px_color-mix(in_oklab,var(--primary)_55%,transparent)]",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        className,
      )}
    >
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-secondary/60">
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
              className="absolute inset-0 opacity-70"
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
        {locked && (
          <span className="absolute right-3 top-3 inline-flex items-center gap-1.5 rounded-full border border-glass-border bg-background/70 px-2.5 py-1 text-[11px] text-muted-foreground backdrop-blur">
            <Lock
              className="size-3 transition-transform duration-300 group-hover:-translate-y-[1px]"
              strokeWidth={2}
              aria-hidden
            />
            Verrouillé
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

        <div className="mt-auto flex items-center justify-between pt-1">
          <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
            <Lock className="size-3.5" strokeWidth={1.75} aria-hidden />
            Accès verrouillé
          </span>
          <span className="text-xs font-medium text-primary opacity-0 transition-opacity duration-300 group-hover:opacity-100">
            Voir le semestre →
          </span>
        </div>
      </div>
    </button>
  );
}