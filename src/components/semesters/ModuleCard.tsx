import { Link } from "@tanstack/react-router";
import { Sparkles } from "lucide-react";

import { cn } from "@/lib/utils";
import type { Module } from "@/lib/modules";

export function ModuleCard({ module, className }: { module: Module; className?: string }) {
  const completed = module.status === "completed" || module.progress >= 100;
  const label = completed ? "Revoir" : module.progress > 0 ? "Continuer" : "Commencer";

  return (
    <Link
      to="/semestres/$semesterId/module/$moduleId"
      params={{ semesterId: module.semesterId, moduleId: module.id }}
      aria-label={`${module.title} — ${label}`}
      className={cn(
        "group relative flex h-full w-full flex-col overflow-hidden rounded-2xl border border-glass-border bg-card text-left transition-all duration-300",
        "hover:-translate-y-[3px] hover:border-primary/50 hover:shadow-[0_18px_50px_-28px_color-mix(in_oklab,var(--primary)_55%,transparent)]",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        completed &&
          "border-primary/40 shadow-[0_0_0_1px_color-mix(in_oklab,var(--primary)_30%,transparent),0_18px_50px_-28px_color-mix(in_oklab,var(--primary)_55%,transparent)]",
        className,
      )}
    >
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-secondary/60">
        {module.image ? (
          <img
            src={module.image}
            alt={`Illustration du module ${module.title}`}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.02]"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center transition-transform duration-500 group-hover:scale-[1.02]">
            <div
              aria-hidden
              className="absolute inset-0 opacity-70"
              style={{
                background:
                  "radial-gradient(120% 80% at 50% 20%, color-mix(in oklab, var(--primary) 20%, transparent), transparent 60%)",
              }}
            />
            <span className="relative font-display text-4xl font-semibold text-foreground/70">
              {module.title.charAt(0)}
            </span>
          </div>
        )}
        {completed && (
          <span className="absolute right-3 top-3 inline-flex items-center gap-1.5 rounded-full border border-primary/40 bg-background/70 px-2.5 py-1 text-[11px] text-primary backdrop-blur">
            <Sparkles className="size-3" strokeWidth={2} aria-hidden />
            Module maîtrisé
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-4 p-5">
        <div>
          <h3 className="text-base font-semibold text-foreground">{module.title}</h3>
          <p className="mt-1 text-xs text-muted-foreground">{module.coursesCount} cours</p>
        </div>

        <div className="flex flex-col gap-1.5">
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-secondary/60">
            <div
              className="h-full rounded-full bg-primary transition-[width] duration-700 ease-out"
              style={{ width: `${Math.max(0, Math.min(100, module.progress))}%` }}
            />
          </div>
          <span className="text-[11px] tabular-nums text-muted-foreground">{module.progress} %</span>
        </div>

        <div className="mt-auto flex items-center justify-between pt-1">
          <span className="text-xs text-muted-foreground">
            {completed ? "Terminé" : module.progress > 0 ? "En cours" : "Non commencé"}
          </span>
          <span className="text-xs font-medium text-primary transition-transform duration-300 group-hover:translate-x-0.5">
            {label} →
          </span>
        </div>
      </div>
    </Link>
  );
}