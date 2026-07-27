import { useEffect, useState } from "react";
import { Check, ChevronLeft, ChevronRight, FileText, Image as ImageIcon, Percent, X } from "lucide-react";

import { cn } from "@/lib/utils";
import type { QcmQuestion } from "@/lib/qcm";

export function SimpleImageModal({
  images,
  index,
  onIndexChange,
  onClose,
}: {
  images: string[];
  index: number;
  onIndexChange: (i: number) => void;
  onClose: () => void;
}) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowLeft" && images.length > 1)
        onIndexChange((index - 1 + images.length) % images.length);
      if (e.key === "ArrowRight" && images.length > 1) onIndexChange((index + 1) % images.length);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [images.length, index, onClose, onIndexChange]);

  return (
    <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-background/85 backdrop-blur-sm" onClick={onClose} />
      <div className="relative flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-glass-border bg-card shadow-2xl">
        <div className="flex items-center justify-between border-b border-glass-border px-4 py-3">
          <p className="text-xs text-muted-foreground tabular-nums">
            {index + 1} / {images.length}
          </p>
          <button onClick={onClose} className="rounded-full p-1.5 text-muted-foreground hover:text-foreground" aria-label="Fermer">
            <X className="size-4" />
          </button>
        </div>
        <div className="relative flex flex-1 items-center justify-center overflow-auto bg-background/40 p-4">
          <img src={images[index]} alt="" className="max-h-[80vh] max-w-full object-contain" />
          {images.length > 1 && (
            <>
              <button
                onClick={() => onIndexChange((index - 1 + images.length) % images.length)}
                className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full border border-glass-border bg-background/70 p-2 text-foreground hover:border-primary/40 hover:text-primary"
                aria-label="Précédente"
              >
                <ChevronLeft className="size-4" />
              </button>
              <button
                onClick={() => onIndexChange((index + 1) % images.length)}
                className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full border border-glass-border bg-background/70 p-2 text-foreground hover:border-primary/40 hover:text-primary"
                aria-label="Suivante"
              >
                <ChevronRight className="size-4" />
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export function ProofModal({ source, onClose }: { source: string | null; onClose: () => void }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);
  return (
    <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-background/70 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-lg rounded-2xl border border-glass-border bg-card p-6 shadow-2xl">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-foreground">Preuve pédagogique</h3>
          <button onClick={onClose} className="rounded-full p-1.5 text-muted-foreground hover:text-foreground" aria-label="Fermer">
            <X className="size-4" />
          </button>
        </div>
        <p className="mt-3 text-sm text-muted-foreground">{source ?? "Source non disponible."}</p>
      </div>
    </div>
  );
}

export function ReviewQuestion({
  question,
  index,
  selected,
}: {
  question: QcmQuestion;
  index: number;
  selected: string[];
}) {
  const [showStats, setShowStats] = useState(false);
  const [proofOpen, setProofOpen] = useState(false);
  const [imageOpen, setImageOpen] = useState<number | null>(null);

  const correctionOf = (id: string, isCorrect: boolean) => {
    const chosen = selected.includes(id);
    if (chosen && isCorrect) return "correct";
    if (chosen && !isCorrect) return "wrong";
    if (!chosen && isCorrect) return "missed";
    return "neutral";
  };

  return (
    <article className="rounded-2xl border border-glass-border bg-card/60 p-6 backdrop-blur-sm sm:p-7">
      <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
        <span className="rounded-full bg-primary/10 px-2.5 py-1 font-medium text-primary">Q{index + 1}</span>
        <span className="rounded-full border border-glass-border px-2.5 py-1">
          {question.type === "single" ? "Réponse unique" : "Une ou plusieurs réponses"}
        </span>
      </div>
      <p className="mt-4 text-base leading-relaxed text-foreground">{question.text}</p>

      {question.images.length > 0 && (
        <button
          type="button"
          onClick={() => setImageOpen(0)}
          className="mt-3 inline-flex items-center gap-2 rounded-full border border-glass-border bg-background/40 px-3.5 py-1.5 text-xs text-foreground hover:border-primary/40 hover:text-primary"
        >
          <ImageIcon className="size-3.5" /> Ouvrir l'image
        </button>
      )}

      <ul className="mt-5 flex flex-col gap-2">
        {question.propositions.map((p) => {
          const c = correctionOf(p.id, p.isCorrect);
          const stat = question.stats?.[p.id];
          const isChecked = selected.includes(p.id);
          return (
            <li
              key={p.id}
              className={cn(
                "flex items-start gap-3 rounded-xl border px-4 py-3",
                c === "correct" && "border-emerald-500/60 bg-emerald-500/10",
                c === "wrong" && "border-rose-500/60 bg-rose-500/10",
                c === "missed" && "border-amber-500/60 bg-amber-500/10",
                c === "neutral" && "border-glass-border bg-background/20 opacity-80",
              )}
            >
              <span
                className={cn(
                  "mt-0.5 flex size-6 shrink-0 items-center justify-center border text-xs font-semibold",
                  question.type === "single" ? "rounded-full" : "rounded-md",
                  isChecked ? "border-primary bg-primary text-primary-foreground" : "border-glass-border text-muted-foreground",
                )}
                aria-hidden
              >
                {isChecked ? <Check className="size-3.5" /> : p.label}
              </span>
              <span className="flex-1 text-sm text-foreground">{p.text}</span>
              {showStats && (
                <span className="shrink-0 text-xs font-medium text-muted-foreground">
                  {typeof stat === "number" ? `${stat} %` : "—"}
                </span>
              )}
              <span className="shrink-0 text-[11px] font-medium uppercase tracking-wide">
                {c === "correct" && <span className="text-emerald-500">Correcte</span>}
                {c === "wrong" && <span className="text-rose-500">Incorrecte</span>}
                {c === "missed" && <span className="text-amber-500">Réponse correcte oubliée</span>}
              </span>
            </li>
          );
        })}
      </ul>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setShowStats((v) => !v)}
          className="inline-flex h-9 items-center gap-1.5 rounded-full border border-glass-border bg-background/40 px-3.5 text-xs text-foreground hover:border-primary/40 hover:text-primary"
        >
          <Percent className="size-3.5" /> Pourcentages
        </button>
        {question.proofImage && (
          <button
            type="button"
            onClick={() => setProofOpen(true)}
            className="inline-flex h-9 items-center gap-1.5 rounded-full border border-glass-border bg-background/40 px-3.5 text-xs text-foreground hover:border-primary/40 hover:text-primary"
          >
            <FileText className="size-3.5" /> Preuve
          </button>
        )}
      </div>

      {imageOpen !== null && question.images.length > 0 && (
        <SimpleImageModal
          images={question.images}
          index={imageOpen}
          onIndexChange={setImageOpen}
          onClose={() => setImageOpen(null)}
        />
      )}
      {proofOpen && question.proofImage && (
        <ProofModal source={question.proofSource} onClose={() => setProofOpen(false)} />
      )}
    </article>
  );
}