import { Link, useParams } from "@tanstack/react-router";
import { X } from "lucide-react";
import { useEffect } from "react";

import { cn } from "@/lib/utils";
import { useStudentModules, useStudentSemester } from "@/lib/student-content";

type Props = {
  semesterId: string;
  activeModuleId: string;
  open: boolean;
  onClose: () => void;
};

export function ModuleSidebar({ semesterId, activeModuleId, open, onClose }: Props) {
  // Shared hierarchy repository: admin-created modules show up here too.
  const modules = useStudentModules(semesterId);
  const semester = useStudentSemester(semesterId);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  const content = (
    <>
      <div className="flex items-center justify-between px-4 pb-4 pt-5 lg:pt-6">
        <div>
          <p className="text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
            Semestre
          </p>
          <p className="mt-1 text-sm font-semibold text-foreground">
            {semester?.name ?? `Semestre ${semesterId.replace(/^s/i, "")}`}
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Fermer"
          className="rounded-full p-1.5 text-muted-foreground hover:text-foreground lg:hidden"
        >
          <X className="size-4" />
        </button>
      </div>
      <nav aria-label="Modules du semestre" className="flex-1 overflow-y-auto px-2 pb-6">
        <ul className="flex flex-col gap-1">
          {modules.map((m) => {
            const active = m.id === activeModuleId;
            return (
              <li key={m.id}>
                <Link
                  to="/semestres/$semesterId/module/$moduleId"
                  params={{ semesterId, moduleId: m.id }}
                  onClick={onClose}
                  className={cn(
                    "group relative flex items-center gap-2 rounded-lg px-3 py-2 text-sm transition-colors",
                    active
                      ? "bg-primary/10 text-primary"
                      : "text-muted-foreground hover:bg-secondary/60 hover:text-foreground",
                  )}
                >
                  {active && (
                    <span
                      aria-hidden
                      className="absolute inset-y-1.5 left-0 w-0.5 rounded-full bg-primary"
                    />
                  )}
                  <span
                    aria-hidden
                    className={cn(
                      "size-1.5 shrink-0 rounded-full",
                      active ? "bg-primary" : "bg-muted-foreground/40",
                    )}
                  />
                  <span className="truncate">{m.title}</span>
                </Link>
              </li>
            );
          })}
          {modules.length === 0 && (
            <li className="px-3 py-2 text-xs text-muted-foreground">Aucun module</li>
          )}
        </ul>
      </nav>
    </>
  );

  return (
    <>
      {/* Desktop sidebar */}
      <aside className="sticky top-24 hidden h-[calc(100vh-8rem)] w-60 shrink-0 flex-col rounded-2xl border border-glass-border bg-card/60 backdrop-blur-sm lg:flex">
        {content}
      </aside>

      {/* Mobile drawer */}
      <div
        aria-hidden={!open}
        className={cn(
          "fixed inset-0 z-[80] lg:hidden",
          open ? "pointer-events-auto" : "pointer-events-none",
        )}
      >
        <div
          onClick={onClose}
          className={cn(
            "absolute inset-0 bg-background/70 backdrop-blur-sm transition-opacity duration-300",
            open ? "opacity-100" : "opacity-0",
          )}
        />
        <div
          role="dialog"
          aria-label="Modules du semestre"
          className={cn(
            "absolute inset-y-0 left-0 flex w-72 max-w-[85vw] flex-col border-r border-glass-border bg-card shadow-2xl transition-transform duration-300",
            open ? "translate-x-0" : "-translate-x-full",
          )}
        >
          {content}
        </div>
      </div>
    </>
  );
}
