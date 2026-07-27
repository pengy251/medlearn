import { Sparkles } from "lucide-react";

import { cn } from "@/lib/utils";

export function ModuleProgress({ value }: { value: number }) {
  const clamped = Math.max(0, Math.min(100, value));
  const completed = clamped >= 100;
  const label = completed ? "Module maîtrisé" : clamped > 0 ? "En cours" : "Non commencé";

  return (
    <section
      className={cn(
        "rounded-2xl border border-glass-border bg-card/60 p-6 backdrop-blur-sm",
        completed &&
          "border-primary/40 shadow-[0_0_0_1px_color-mix(in_oklab,var(--primary)_25%,transparent),0_20px_60px_-30px_color-mix(in_oklab,var(--primary)_45%,transparent)]",
      )}
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
            Progression du module
          </p>
          <p className="mt-1 text-lg font-medium text-foreground">{clamped} % terminé</p>
        </div>
        <span
          className={cn(
            "inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs",
            completed
              ? "border border-primary/40 bg-primary/10 text-primary"
              : "border border-glass-border bg-secondary/60 text-muted-foreground",
          )}
        >
          {completed && <Sparkles className="size-3" strokeWidth={2} aria-hidden />}
          {label}
        </span>
      </div>
      <div className="mt-4 h-1.5 w-full overflow-hidden rounded-full bg-secondary/60">
        <div
          className="h-full rounded-full bg-primary transition-[width] duration-700 ease-out"
          style={{ width: `${clamped}%` }}
        />
      </div>
    </section>
  );
}