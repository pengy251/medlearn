import { Link, useParams } from "@tanstack/react-router";
import { BookOpen, Layers, PlayCircle, ListChecks, X } from "lucide-react";
import { useEffect } from "react";

import { cn } from "@/lib/utils";

type Kind = "resume" | "flashcards" | "videos" | "qcm";

const ITEMS: {
  kind: Kind;
  label: string;
  icon: typeof BookOpen;
  to:
    | "/semestres/$semesterId/module/$moduleId/course/$courseId/resume"
    | "/semestres/$semesterId/module/$moduleId/course/$courseId/flashcards"
    | "/semestres/$semesterId/module/$moduleId/course/$courseId/videos"
    | "/semestres/$semesterId/module/$moduleId/course/$courseId/qcm";
}[] = [
  { kind: "resume", label: "Résumé", icon: BookOpen, to: "/semestres/$semesterId/module/$moduleId/course/$courseId/resume" },
  { kind: "flashcards", label: "Flashcards", icon: Layers, to: "/semestres/$semesterId/module/$moduleId/course/$courseId/flashcards" },
  { kind: "videos", label: "Vidéos", icon: PlayCircle, to: "/semestres/$semesterId/module/$moduleId/course/$courseId/videos" },
  { kind: "qcm", label: "QCM", icon: ListChecks, to: "/semestres/$semesterId/module/$moduleId/course/$courseId/qcm" },
];

type Props = {
  active: Kind;
  courseTitle: string;
  open: boolean;
  onClose: () => void;
};

export function CourseSidebar({ active, courseTitle, open, onClose }: Props) {
  const { semesterId, moduleId, courseId } = useParams({ strict: false }) as {
    semesterId: string;
    moduleId: string;
    courseId: string;
  };

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  const content = (
    <>
      <div className="flex items-start justify-between gap-3 px-4 pb-4 pt-5 lg:pt-6">
        <div className="min-w-0">
          <p className="text-[10px] uppercase tracking-[0.14em] text-muted-foreground">Cours</p>
          <p className="mt-1 truncate text-sm font-semibold text-foreground" title={courseTitle}>
            {courseTitle}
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
      <nav aria-label="Contenu du cours" className="flex-1 overflow-y-auto px-2 pb-6">
        <ul className="flex flex-col gap-1">
          {ITEMS.map((item) => {
            const isActive = item.kind === active;
            const Icon = item.icon;
            return (
              <li key={item.kind}>
                <Link
                  to={item.to}
                  params={{ semesterId, moduleId, courseId }}
                  onClick={onClose}
                  className={cn(
                    "group relative flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm transition-colors",
                    isActive
                      ? "bg-primary/10 text-primary"
                      : "text-muted-foreground hover:bg-secondary/60 hover:text-foreground",
                  )}
                  aria-current={isActive ? "page" : undefined}
                >
                  {isActive && (
                    <span
                      aria-hidden
                      className="absolute inset-y-1.5 left-0 w-0.5 rounded-full bg-primary"
                    />
                  )}
                  <Icon className={cn("size-4 shrink-0", isActive ? "text-primary" : "")} />
                  <span className="truncate">{item.label}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </>
  );

  return (
    <>
      <aside className="sticky top-24 hidden h-[calc(100vh-8rem)] w-56 shrink-0 flex-col rounded-2xl border border-glass-border bg-card/60 backdrop-blur-sm lg:flex">
        {content}
      </aside>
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
          aria-label="Contenu du cours"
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