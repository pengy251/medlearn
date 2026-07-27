import { ChevronLeft, ChevronRight } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";

import { cn } from "@/lib/utils";
import {
  type Flashcard,
  getSavedIndex,
  getViewedIds,
  markViewed,
  saveIndex,
} from "@/lib/flashcards";

type Props = {
  courseId: string;
  cards: Flashcard[];
};

export function FlashcardViewer({ courseId, cards }: Props) {
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [viewed, setViewed] = useState<string[]>([]);
  const total = cards.length;
  const touchStartX = useRef<number | null>(null);

  // Restore state
  useEffect(() => {
    const saved = getSavedIndex(courseId);
    setIndex(Math.min(Math.max(saved, 0), Math.max(total - 1, 0)));
    setViewed(getViewedIds(courseId));
  }, [courseId, total]);

  const current = cards[index];

  // Mark current as viewed
  useEffect(() => {
    if (!current) return;
    markViewed(courseId, current.id);
    setViewed((prev) => (prev.includes(current.id) ? prev : [...prev, current.id]));
    saveIndex(courseId, index);
  }, [courseId, current, index]);

  const goPrev = useCallback(() => {
    setFlipped(false);
    setIndex((i) => Math.max(0, i - 1));
  }, []);
  const goNext = useCallback(() => {
    setFlipped(false);
    setIndex((i) => Math.min(total - 1, i + 1));
  }, [total]);
  const flip = useCallback(() => setFlipped((f) => !f), []);

  // Keyboard
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && ["INPUT", "TEXTAREA"].includes(target.tagName)) return;
      if (e.key === "ArrowLeft") { e.preventDefault(); goPrev(); }
      else if (e.key === "ArrowRight") { e.preventDefault(); goNext(); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [goPrev, goNext]);

  if (total === 0 || !current) return null;

  const atFirst = index === 0;
  const atLast = index === total - 1;
  const viewedCount = viewed.length;
  const progress = Math.round((viewedCount / total) * 100);

  const onTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
  };
  const onTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const dx = e.changedTouches[0].clientX - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(dx) < 50) return;
    if (dx < 0 && !atLast) goNext();
    else if (dx > 0 && !atFirst) goPrev();
  };

  return (
    <div className="flex flex-col items-center gap-6">
      {/* Counter */}
      <div className="flex w-full max-w-3xl items-center justify-between text-xs text-muted-foreground">
        <span className="tabular-nums">
          <span className="font-semibold text-foreground">{index + 1}</span> / {total}
        </span>
        <span>{viewedCount} carte{viewedCount > 1 ? "s" : ""} consultée{viewedCount > 1 ? "s" : ""} sur {total}</span>
      </div>

      {/* Progress */}
      <div className="h-0.5 w-full max-w-3xl overflow-hidden rounded-full bg-secondary/60">
        <div
          className="h-full bg-primary transition-all duration-500"
          style={{ width: `${progress}%` }}
        />
      </div>

      {/* Card + nav */}
      <div className="flex w-full items-center justify-center gap-3 sm:gap-5">
        <button
          type="button"
          onClick={goPrev}
          disabled={atFirst}
          aria-label="Carte précédente"
          className={cn(
            "hidden shrink-0 rounded-full border border-glass-border bg-card/70 p-3 text-foreground backdrop-blur-sm transition-all sm:inline-flex",
            "hover:border-primary/50 hover:text-primary disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:border-glass-border disabled:hover:text-foreground",
          )}
        >
          <ChevronLeft className="size-5" />
        </button>

        <div
          role="button"
          tabIndex={0}
          aria-label={flipped ? "Afficher la question" : "Afficher la réponse"}
          onClick={flip}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              flip();
            }
          }}
          onTouchStart={onTouchStart}
          onTouchEnd={onTouchEnd}
          className="group relative w-full max-w-3xl cursor-pointer outline-none [perspective:1400px] focus-visible:ring-2 focus-visible:ring-primary/60 focus-visible:ring-offset-2 focus-visible:ring-offset-background rounded-3xl"
          style={{ aspectRatio: "16 / 10" }}
        >
          <div
            className={cn(
              "relative h-full w-full transition-transform duration-500 ease-out [transform-style:preserve-3d]",
              flipped && "[transform:rotateY(180deg)]",
            )}
          >
            {/* Front */}
            <FaceCard side="front" label="Question" text={current.question} />
            {/* Back */}
            <FaceCard side="back" label="Réponse" text={current.answer} />
          </div>
        </div>

        <button
          type="button"
          onClick={goNext}
          disabled={atLast}
          aria-label="Carte suivante"
          className={cn(
            "hidden shrink-0 rounded-full border border-glass-border bg-card/70 p-3 text-foreground backdrop-blur-sm transition-all sm:inline-flex",
            "hover:border-primary/50 hover:text-primary disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:border-glass-border disabled:hover:text-foreground",
          )}
        >
          <ChevronRight className="size-5" />
        </button>
      </div>

      <p className="text-xs text-muted-foreground">
        {flipped ? "Cliquez pour revenir à la question." : "Cliquez sur la carte pour afficher la réponse."}
      </p>

      {/* Mobile nav */}
      <div className="flex w-full max-w-3xl items-center justify-between gap-3 sm:hidden">
        <button
          type="button"
          onClick={goPrev}
          disabled={atFirst}
          aria-label="Carte précédente"
          className="inline-flex flex-1 items-center justify-center gap-2 rounded-full border border-glass-border bg-card/70 px-4 py-2.5 text-sm text-foreground disabled:opacity-30"
        >
          <ChevronLeft className="size-4" /> Précédente
        </button>
        <button
          type="button"
          onClick={goNext}
          disabled={atLast}
          aria-label="Carte suivante"
          className="inline-flex flex-1 items-center justify-center gap-2 rounded-full border border-glass-border bg-card/70 px-4 py-2.5 text-sm text-foreground disabled:opacity-30"
        >
          Suivante <ChevronRight className="size-4" />
        </button>
      </div>
    </div>
  );
}

function FaceCard({
  side,
  label,
  text,
}: {
  side: "front" | "back";
  label: string;
  text: string;
}) {
  return (
    <div
      className={cn(
        "absolute inset-0 flex flex-col items-center justify-center rounded-3xl border border-glass-border bg-card/80 px-6 py-10 text-center shadow-[0_20px_60px_-30px_rgba(0,0,0,0.5)] backdrop-blur-sm sm:px-12",
        "[backface-visibility:hidden]",
        side === "back" && "[transform:rotateY(180deg)]",
      )}
    >
      <span
        className={cn(
          "mb-6 rounded-full border px-3 py-1 text-[10px] uppercase tracking-[0.16em]",
          side === "front"
            ? "border-glass-border text-muted-foreground"
            : "border-primary/40 bg-primary/10 text-primary",
        )}
      >
        {label}
      </span>
      <p className="max-w-2xl text-balance text-lg font-medium leading-relaxed text-foreground sm:text-xl">
        {text}
      </p>
    </div>
  );
}