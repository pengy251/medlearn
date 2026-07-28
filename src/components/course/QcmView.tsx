import { type ReactNode, useEffect, useMemo, useRef, useState } from "react";
import {
  Check,
  ChevronLeft,
  ChevronRight,
  FileText,
  Image as ImageIcon,
  List,
  Maximize2,
  Minus,
  Percent,
  Plus,
  RotateCcw,
  X,
} from "lucide-react";

import { cn } from "@/lib/utils";
import {
  type QcmAnswerState,
  type QcmQuestion,
  type QcmSession,
  getAnswerState,
  getQuestionsForSession,
  resetAnswerState,
  saveAnswerState,
} from "@/lib/qcm";

/** Pluggable persistence so course QCM and full exams keep separate progress. */
export type QcmStorage = {
  getAnswer: (questionId: string) => QcmAnswerState | null;
  saveAnswer: (state: QcmAnswerState) => void;
  resetAnswer: (questionId: string) => void;
};

const courseStorage: QcmStorage = {
  getAnswer: getAnswerState,
  saveAnswer: saveAnswerState,
  resetAnswer: resetAnswerState,
};

export type QcmGroup = { id: string; label: string; questions: QcmQuestion[] };

type Props = {
  courseId?: string;
  sessions?: QcmSession[];
  /** Optional explicit grouping (used by full exams). Falls back to `sessions`. */
  groups?: QcmGroup[];
  allQuestions: QcmQuestion[];
  initialQuestionId: string;
  onQuestionChange: (id: string) => void;
  storage?: QcmStorage;
  /** Extra buttons rendered next to the "Questions" button (e.g. exam reset). */
  extraActions?: ReactNode;
};

type Correction = "correct" | "wrong" | "missed" | "neutral";

export function QcmView({
  sessions,
  groups,
  allQuestions,
  initialQuestionId,
  onQuestionChange,
  storage = courseStorage,
  extraActions,
}: Props) {
  const [questionId, setQuestionId] = useState(initialQuestionId);
  const [panelOpen, setPanelOpen] = useState(false);
  const [selected, setSelected] = useState<string[]>([]);
  const [validated, setValidated] = useState(false);
  const [showStats, setShowStats] = useState(false);
  const [imageIndex, setImageIndex] = useState<number | null>(null);
  const [proofOpen, setProofOpen] = useState(false);
  const [resetOpen, setResetOpen] = useState(false);

  const question = useMemo(
    () => allQuestions.find((q) => q.id === questionId) ?? allQuestions[0],
    [allQuestions, questionId],
  );
  const sessionGroups: QcmGroup[] = useMemo(
    () =>
      groups ??
      (sessions ?? []).map((s) => ({
        id: s.id,
        label: s.label,
        questions: getQuestionsForSession(s.id),
      })),
    [groups, sessions],
  );
  const groupLabel = sessionGroups.find((g) =>
    g.questions.some((q) => q.id === question?.id),
  )?.label;

  const index = allQuestions.findIndex((q) => q.id === question?.id);
  const hasPrev = index > 0;
  const hasNext = index >= 0 && index < allQuestions.length - 1;

  // Load saved answer when question changes
  useEffect(() => {
    if (!question) return;
    const saved = storage.getAnswer(question.id);
    setSelected(saved?.selectedPropositionIds ?? []);
    setValidated(saved?.validated ?? false);
    setShowStats(false);
    setImageIndex(null);
    setProofOpen(false);
    onQuestionChange(question.id);
  }, [question, onQuestionChange, storage]);

  if (!question) return null;

  const toggle = (id: string) => {
    if (validated) return;
    if (question.type === "single") setSelected([id]);
    else setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));
  };

  const validate = () => {
    setValidated(true);
    storage.saveAnswer({
      questionId: question.id,
      selectedPropositionIds: selected,
      validated: true,
    });
  };

  const doReset = () => {
    storage.resetAnswer(question.id);
    setSelected([]);
    setValidated(false);
    setShowStats(false);
  };

  const goTo = (id: string) => {
    setQuestionId(id);
    setPanelOpen(false);
  };

  const correctionOf = (propId: string, isCorrect: boolean): Correction => {
    if (!validated) return "neutral";
    const chosen = selected.includes(propId);
    if (chosen && isCorrect) return "correct";
    if (chosen && !isCorrect) return "wrong";
    if (!chosen && isCorrect) return "missed";
    return "neutral";
  };

  const overall = (() => {
    if (!validated) return null;
    const correctIds = question.propositions.filter((p) => p.isCorrect).map((p) => p.id);
    const selectedSet = new Set(selected);
    const allCorrectSelected = correctIds.every((id) => selectedSet.has(id));
    const noWrongSelected = selected.every((id) => correctIds.includes(id));
    if (allCorrectSelected && noWrongSelected) return "correct";
    if (selected.some((id) => correctIds.includes(id))) return "partial";
    return "wrong";
  })();

  return (
    <div className="relative">
      {/* Panel button */}
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={() => setPanelOpen(true)}
          className="inline-flex items-center gap-2 rounded-full border border-glass-border bg-card px-3.5 py-2 text-sm text-foreground transition-colors hover:border-primary/40 hover:text-primary"
        >
          <List className="size-4" />
          Questions
        </button>
        {extraActions}
      </div>

      {/* Question card */}
      <article className="mt-6 rounded-2xl border border-glass-border bg-card/60 p-6 backdrop-blur-sm sm:p-8">
        <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
          {groupLabel && (
            <span className="rounded-full bg-secondary/60 px-2.5 py-1 text-foreground">
              {groupLabel}
            </span>
          )}
          <span className="rounded-full bg-primary/10 px-2.5 py-1 font-medium text-primary">
            {question.originalNumber}
          </span>
          <span className="rounded-full border border-glass-border px-2.5 py-1">
            Question {index + 1} sur {allQuestions.length}
          </span>
          <span className="rounded-full border border-glass-border px-2.5 py-1">
            {question.type === "single" ? "Réponse unique" : "Une ou plusieurs réponses"}
          </span>
        </div>

        <p className="mt-5 text-base leading-relaxed text-foreground sm:text-lg">{question.text}</p>

        {question.images.length > 0 && (
          <button
            type="button"
            onClick={() => setImageIndex(0)}
            className="mt-4 inline-flex items-center gap-2 rounded-full border border-glass-border bg-background/40 px-3.5 py-1.5 text-xs text-foreground hover:border-primary/40 hover:text-primary"
          >
            <ImageIcon className="size-3.5" /> Ouvrir l'image
          </button>
        )}

        {/* Propositions */}
        <ul className="mt-6 flex flex-col gap-2.5">
          {question.propositions.map((p) => {
            const isChecked = selected.includes(p.id);
            const c = correctionOf(p.id, p.isCorrect);
            const stat = question.stats?.[p.id];
            return (
              <li key={p.id}>
                <button
                  type="button"
                  onClick={() => toggle(p.id)}
                  disabled={validated}
                  aria-pressed={isChecked}
                  className={cn(
                    "group flex w-full items-start gap-3 rounded-xl border px-4 py-3 text-left transition-all",
                    !validated && isChecked && "border-primary/60 bg-primary/10",
                    !validated &&
                      !isChecked &&
                      "border-glass-border bg-background/30 hover:border-primary/30",
                    c === "correct" && "border-emerald-500/60 bg-emerald-500/10",
                    c === "wrong" && "border-rose-500/60 bg-rose-500/10",
                    c === "missed" && "border-amber-500/60 bg-amber-500/10",
                    c === "neutral" &&
                      validated &&
                      "border-glass-border bg-background/20 opacity-80",
                  )}
                >
                  <span
                    className={cn(
                      "mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-md border text-xs font-semibold",
                      question.type === "single" ? "rounded-full" : "rounded-md",
                      isChecked
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-glass-border text-muted-foreground",
                    )}
                    aria-hidden
                  >
                    {isChecked ? <Check className="size-3.5" /> : p.label}
                  </span>
                  <span className="flex-1 text-sm text-foreground">{p.text}</span>
                  {showStats && validated && (
                    <span className="shrink-0 text-xs font-medium text-muted-foreground">
                      {typeof stat === "number" ? `${stat} %` : "—"}
                    </span>
                  )}
                  {validated && (
                    <span className="shrink-0 text-[11px] font-medium uppercase tracking-wide">
                      {c === "correct" && <span className="text-emerald-500">Correcte</span>}
                      {c === "wrong" && <span className="text-rose-500">Incorrecte</span>}
                      {c === "missed" && <span className="text-amber-500">Réponse oubliée</span>}
                    </span>
                  )}
                </button>
              </li>
            );
          })}
        </ul>

        {/* Feedback */}
        {validated && (
          <p
            className={cn(
              "mt-5 text-sm",
              overall === "correct" && "text-emerald-500",
              overall === "partial" && "text-amber-500",
              overall === "wrong" && "text-rose-500",
            )}
            role="status"
          >
            {overall === "correct" && "Réponse correcte."}
            {overall === "partial" && "Réponse partiellement correcte."}
            {overall === "wrong" && "Réponse incorrecte."}
          </p>
        )}

        {/* Actions */}
        <div className="mt-6 flex flex-wrap items-center gap-2">
          {!validated ? (
            <button
              type="button"
              onClick={validate}
              disabled={selected.length === 0}
              className="inline-flex h-10 items-center rounded-full bg-primary px-5 text-sm font-medium text-primary-foreground transition-transform hover:-translate-y-0.5 disabled:opacity-50 disabled:hover:translate-y-0"
            >
              Valider
            </button>
          ) : (
            <span className="inline-flex h-10 items-center rounded-full border border-emerald-500/40 bg-emerald-500/10 px-4 text-sm text-emerald-500">
              Validée
            </span>
          )}
          <button
            type="button"
            onClick={() => setShowStats((v) => !v)}
            disabled={!validated}
            title="Voir les pourcentages"
            className="inline-flex h-10 items-center gap-1.5 rounded-full border border-glass-border bg-background/40 px-4 text-sm text-foreground hover:border-primary/40 hover:text-primary disabled:opacity-40"
          >
            <Percent className="size-4" /> %
          </button>
          <button
            type="button"
            onClick={() => setProofOpen(true)}
            className="inline-flex h-10 items-center gap-1.5 rounded-full border border-glass-border bg-background/40 px-4 text-sm text-foreground hover:border-primary/40 hover:text-primary"
          >
            <FileText className="size-4" /> Preuve
          </button>
          <button
            type="button"
            onClick={() => setResetOpen(true)}
            title="Remettre à zéro"
            aria-label="Remettre à zéro"
            className="ml-auto inline-flex size-10 items-center justify-center rounded-full border border-glass-border bg-background/40 text-muted-foreground hover:border-primary/40 hover:text-primary"
          >
            <RotateCcw className="size-4" />
          </button>
        </div>

        {showStats && validated && !question.stats && (
          <p className="mt-3 text-xs text-muted-foreground">
            Statistiques indisponibles pour le moment.
          </p>
        )}
      </article>

      {/* Prev / Next */}
      <div className="mt-6 flex items-center justify-between gap-3">
        <button
          type="button"
          disabled={!hasPrev}
          onClick={() => hasPrev && goTo(allQuestions[index - 1].id)}
          className="inline-flex items-center gap-2 rounded-full border border-glass-border bg-card px-4 py-2 text-sm text-foreground transition-colors hover:border-primary/40 hover:text-primary disabled:opacity-40 disabled:hover:border-glass-border disabled:hover:text-foreground"
        >
          <ChevronLeft className="size-4" /> Question précédente
        </button>
        <button
          type="button"
          disabled={!hasNext}
          onClick={() => hasNext && goTo(allQuestions[index + 1].id)}
          className="inline-flex items-center gap-2 rounded-full border border-glass-border bg-card px-4 py-2 text-sm text-foreground transition-colors hover:border-primary/40 hover:text-primary disabled:opacity-40 disabled:hover:border-glass-border disabled:hover:text-foreground"
        >
          Question suivante <ChevronRight className="size-4" />
        </button>
      </div>

      {/* Questions panel */}
      <QuestionsPanel
        open={panelOpen}
        onClose={() => setPanelOpen(false)}
        groups={sessionGroups}
        activeQuestionId={question.id}
        onSelect={goTo}
      />

      {/* Image modal */}
      {imageIndex !== null && question.images.length > 0 && (
        <ImageModal
          images={question.images}
          index={Math.min(imageIndex, question.images.length - 1)}
          onIndexChange={setImageIndex}
          onClose={() => setImageIndex(null)}
        />
      )}

      {/* Proof window */}
      {proofOpen && (
        <ProofWindow
          image={question.proofImage}
          source={question.proofSource}
          onClose={() => setProofOpen(false)}
        />
      )}

      {/* Reset modal */}
      <ResetModal open={resetOpen} onClose={() => setResetOpen(false)} onConfirm={doReset} />
    </div>
  );
}

function QuestionsPanel({
  open,
  onClose,
  groups,
  activeQuestionId,
  onSelect,
}: {
  open: boolean;
  onClose: () => void;
  groups: QcmGroup[];
  activeQuestionId: string;
  onSelect: (id: string) => void;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  return (
    <div
      aria-hidden={!open}
      className={cn("fixed inset-0 z-[90]", open ? "pointer-events-auto" : "pointer-events-none")}
    >
      <div
        onClick={onClose}
        className={cn(
          "absolute inset-0 bg-background/70 backdrop-blur-sm transition-opacity duration-300",
          open ? "opacity-100" : "opacity-0",
        )}
      />
      <aside
        role="dialog"
        aria-label="Sessions et questions"
        className={cn(
          "absolute inset-y-0 left-0 flex w-80 max-w-[88vw] flex-col border-r border-glass-border bg-card shadow-2xl transition-transform duration-300",
          open ? "translate-x-0" : "-translate-x-full",
        )}
      >
        <div className="flex items-center justify-between border-b border-glass-border px-4 py-4">
          <p className="text-sm font-semibold text-foreground">Questions</p>
          <button
            onClick={onClose}
            aria-label="Fermer"
            className="rounded-full p-1.5 text-muted-foreground hover:text-foreground"
          >
            <X className="size-4" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto px-3 py-4">
          {groups.length === 0 && (
            <p className="px-2 text-sm text-muted-foreground">Aucune session disponible.</p>
          )}
          <ul className="flex flex-col gap-4">
            {groups.map(({ id: groupId, label, questions }) => {
              const hasActive = questions.some((q) => q.id === activeQuestionId);
              const first = questions[0];
              return (
                <li key={groupId}>
                  <button
                    type="button"
                    onClick={() => first && onSelect(first.id)}
                    className={cn(
                      "w-full rounded-lg px-2.5 py-1.5 text-left text-[11px] font-semibold uppercase tracking-[0.14em] transition-colors",
                      hasActive ? "text-primary" : "text-muted-foreground hover:text-foreground",
                    )}
                  >
                    {label}
                  </button>
                  <ul className="mt-1 flex flex-col gap-0.5">
                    {questions.map((q) => {
                      const isActive = q.id === activeQuestionId;
                      return (
                        <li key={q.id}>
                          <button
                            type="button"
                            onClick={() => onSelect(q.id)}
                            className={cn(
                              "relative flex w-full items-center rounded-md px-3 py-1.5 text-sm transition-colors",
                              isActive
                                ? "bg-primary/10 text-primary"
                                : "text-foreground hover:bg-secondary/60",
                            )}
                            aria-current={isActive ? "true" : undefined}
                          >
                            {isActive && (
                              <span
                                aria-hidden
                                className="absolute inset-y-1.5 left-0 w-0.5 rounded-full bg-primary"
                              />
                            )}
                            {q.originalNumber}
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </li>
              );
            })}
          </ul>
        </div>
      </aside>
    </div>
  );
}

function ImageModal({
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
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isFs, setIsFs] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const dragRef = useRef<{ x: number; y: number; startX: number; startY: number } | null>(null);
  const hasMultiple = images.length > 1;

  const reset = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  };

  useEffect(() => {
    reset();
  }, [index]);

  const goPrev = () => hasMultiple && onIndexChange((index - 1 + images.length) % images.length);
  const goNext = () => hasMultiple && onIndexChange((index + 1) % images.length);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      else if (e.key === "ArrowLeft") goPrev();
      else if (e.key === "ArrowRight") goNext();
      else if (e.key === "+" || e.key === "=") setZoom((z) => Math.min(5, z + 0.25));
      else if (e.key === "-") setZoom((z) => Math.max(0.5, z - 0.25));
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose, index, images.length]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      setZoom((z) => Math.min(5, Math.max(0.5, z + (e.deltaY < 0 ? 0.15 : -0.15))));
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, []);

  useEffect(() => {
    const onMove = (e: MouseEvent) => {
      if (!dragRef.current) return;
      setPan({
        x: dragRef.current.startX + (e.clientX - dragRef.current.x),
        y: dragRef.current.startY + (e.clientY - dragRef.current.y),
      });
    };
    const onUp = () => (dragRef.current = null);
    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseup", onUp);
    return () => {
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseup", onUp);
    };
  }, []);

  const toggleFs = async () => {
    const el = containerRef.current?.parentElement;
    if (!el) return;
    if (!document.fullscreenElement) {
      await el.requestFullscreen?.();
      setIsFs(true);
    } else {
      await document.exitFullscreen?.();
      setIsFs(false);
    }
  };

  useEffect(() => {
    const onFs = () => setIsFs(!!document.fullscreenElement);
    document.addEventListener("fullscreenchange", onFs);
    return () => document.removeEventListener("fullscreenchange", onFs);
  }, []);

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-2 sm:p-4">
      <div onClick={onClose} className="absolute inset-0 bg-[#050b1a]/85 backdrop-blur-sm" />
      <div
        className={cn(
          "relative flex h-full max-h-[96vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-primary/20 bg-[#0a1428] shadow-[0_30px_80px_-20px_rgba(6,182,212,0.25)]",
          "sm:h-auto",
        )}
      >
        <div className="flex items-center justify-between gap-2 border-b border-primary/10 px-3 py-2">
          <div className="flex items-center gap-1">
            <button
              onClick={() => setZoom((z) => Math.max(0.5, z - 0.25))}
              className="rounded-md p-1.5 text-muted-foreground hover:bg-primary/10 hover:text-primary"
              aria-label="Zoom arrière"
            >
              <Minus className="size-4" />
            </button>
            <span className="min-w-[3rem] text-center text-xs text-muted-foreground">
              {Math.round(zoom * 100)}%
            </span>
            <button
              onClick={() => setZoom((z) => Math.min(5, z + 0.25))}
              className="rounded-md p-1.5 text-muted-foreground hover:bg-primary/10 hover:text-primary"
              aria-label="Zoom avant"
            >
              <Plus className="size-4" />
            </button>
            <button
              onClick={reset}
              className="ml-1 rounded-md px-2 py-1 text-[11px] text-muted-foreground hover:bg-primary/10 hover:text-primary"
              aria-label="Réinitialiser"
            >
              Reset
            </button>
          </div>
          <div className="flex items-center gap-1">
            <button
              onClick={toggleFs}
              className="rounded-md p-1.5 text-muted-foreground hover:bg-primary/10 hover:text-primary"
              aria-label="Plein écran"
            >
              <Maximize2 className="size-4" />
            </button>
            <button
              onClick={onClose}
              className="rounded-md p-1.5 text-muted-foreground hover:bg-primary/10 hover:text-primary"
              aria-label="Fermer"
            >
              <X className="size-4" />
            </button>
          </div>
        </div>

        <div
          ref={containerRef}
          className={cn(
            "relative flex flex-1 select-none items-center justify-center overflow-hidden bg-[#050b1a]",
            isFs ? "h-screen" : "h-[70vh] sm:h-[72vh]",
          )}
          onMouseDown={(e) => {
            dragRef.current = { x: e.clientX, y: e.clientY, startX: pan.x, startY: pan.y };
          }}
          style={{ cursor: dragRef.current ? "grabbing" : "grab" }}
        >
          <img
            src={images[index]}
            alt={`Illustration ${index + 1} sur ${images.length}`}
            draggable={false}
            style={{
              transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
              transition: dragRef.current ? "none" : "transform 120ms ease-out",
            }}
            className="max-h-full max-w-full object-contain"
          />

          {hasMultiple && (
            <>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  goPrev();
                }}
                aria-label="Image précédente"
                className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full border border-primary/20 bg-[#0a1428]/80 p-2 text-foreground backdrop-blur transition-colors hover:border-primary/60 hover:text-primary"
              >
                <ChevronLeft className="size-5" />
              </button>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  goNext();
                }}
                aria-label="Image suivante"
                className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full border border-primary/20 bg-[#0a1428]/80 p-2 text-foreground backdrop-blur transition-colors hover:border-primary/60 hover:text-primary"
              >
                <ChevronRight className="size-5" />
              </button>
              <div className="absolute bottom-3 left-1/2 -translate-x-1/2 rounded-full border border-primary/20 bg-[#0a1428]/80 px-3 py-1 text-xs text-muted-foreground backdrop-blur">
                Image {index + 1} / {images.length}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

function ProofWindow({
  image,
  source,
  onClose,
}: {
  image: string | null;
  source: string | null;
  onClose: () => void;
}) {
  const [pos, setPos] = useState({ x: 80, y: 100 });
  const [size, setSize] = useState({ w: 480, h: 360 });
  const [zoom, setZoom] = useState(1);
  const dragRef = useRef<{ dx: number; dy: number } | null>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  useEffect(() => {
    const onMove = (e: MouseEvent) => {
      if (!dragRef.current) return;
      setPos({ x: e.clientX - dragRef.current.dx, y: e.clientY - dragRef.current.dy });
    };
    const onUp = () => (dragRef.current = null);
    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseup", onUp);
    return () => {
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseup", onUp);
    };
  }, []);

  return (
    <div
      role="dialog"
      aria-label="Preuve"
      className="fixed z-[95] flex flex-col overflow-hidden rounded-2xl border border-glass-border bg-card shadow-2xl"
      style={{ left: pos.x, top: pos.y, width: size.w, height: size.h, resize: "both" }}
      onMouseDown={(e) => {
        // Enable resize handle: react to size changes via onMouseUp
        if ((e.target as HTMLElement).dataset.role !== "drag") return;
      }}
    >
      <div
        data-role="drag"
        onMouseDown={(e) => {
          dragRef.current = { dx: e.clientX - pos.x, dy: e.clientY - pos.y };
        }}
        className="flex cursor-move items-center justify-between border-b border-glass-border px-3 py-2"
      >
        <p className="truncate text-xs font-medium text-foreground">Preuve</p>
        <div className="flex items-center gap-1">
          <button
            onClick={() => setZoom((z) => Math.max(0.5, z - 0.25))}
            className="rounded-md p-1 text-muted-foreground hover:text-foreground"
            aria-label="Zoom arrière"
          >
            <Minus className="size-3.5" />
          </button>
          <span className="text-[11px] text-muted-foreground">{Math.round(zoom * 100)}%</span>
          <button
            onClick={() => setZoom((z) => Math.min(3, z + 0.25))}
            className="rounded-md p-1 text-muted-foreground hover:text-foreground"
            aria-label="Zoom avant"
          >
            <Plus className="size-3.5" />
          </button>
          <button
            onClick={() =>
              setSize({
                w: Math.min(900, window.innerWidth - 40),
                h: Math.min(700, window.innerHeight - 40),
              })
            }
            className="rounded-md p-1 text-muted-foreground hover:text-foreground"
            aria-label="Agrandir"
          >
            <Maximize2 className="size-3.5" />
          </button>
          <button
            onClick={onClose}
            className="rounded-md p-1 text-muted-foreground hover:text-foreground"
            aria-label="Fermer"
          >
            <X className="size-3.5" />
          </button>
        </div>
      </div>
      <div className="flex-1 overflow-auto bg-background/40 p-2">
        {image ? (
          <img
            src={image}
            alt="Preuve"
            style={{ transform: `scale(${zoom})`, transformOrigin: "top left" }}
            className="max-w-none"
          />
        ) : (
          <div className="flex h-full items-center justify-center px-4 text-center text-sm text-muted-foreground">
            Preuve indisponible pour cette question.
          </div>
        )}
      </div>
      {source && (
        <div className="border-t border-glass-border px-3 py-1.5 text-[11px] text-muted-foreground">
          {source}
        </div>
      )}
    </div>
  );
}

function ResetModal({
  open,
  onClose,
  onConfirm,
}: {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[110] flex items-center justify-center px-4">
      <div
        onClick={onClose}
        aria-hidden
        className="absolute inset-0 bg-background/70 backdrop-blur-sm"
      />
      <div
        role="dialog"
        aria-modal="true"
        className="relative w-full max-w-sm rounded-2xl border border-glass-border bg-card p-6 shadow-2xl"
      >
        <button
          onClick={onClose}
          aria-label="Fermer"
          className="absolute right-3 top-3 rounded-full p-1.5 text-muted-foreground hover:text-foreground"
        >
          <X className="size-4" />
        </button>
        <p className="pr-6 text-sm text-foreground">Remettre cette question à zéro ?</p>
        <div className="mt-6 flex justify-center">
          <button
            type="button"
            onClick={() => {
              onConfirm();
              onClose();
            }}
            aria-label="Confirmer la réinitialisation"
            className="inline-flex size-11 items-center justify-center rounded-full border border-primary/40 bg-primary/10 text-primary transition-colors hover:bg-primary/20"
          >
            <RotateCcw className="size-5" />
          </button>
        </div>
      </div>
    </div>
  );
}
