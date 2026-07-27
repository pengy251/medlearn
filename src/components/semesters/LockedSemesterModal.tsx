import { useEffect, useRef, useState } from "react";
import { Lock, X, Instagram, FileText, Layers, PlayCircle, ListChecks } from "lucide-react";

import { ActionButton, ActionLink } from "@/components/ActionButton";
import { INSTAGRAM_DM_URL } from "@/lib/navigation";
import type { Semester } from "@/lib/semesters";

const INCLUDED_CONTENT = [
  { icon: FileText, label: "Résumés" },
  { icon: Layers, label: "Flashcards" },
  { icon: PlayCircle, label: "Vidéos" },
  { icon: ListChecks, label: "QCM" },
];

export function LockedSemesterModal({
  semester,
  authenticated = false,
  onClose,
}: {
  semester: Semester | null;
  authenticated?: boolean;
  onClose: () => void;
}) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const open = !!semester;
  const [confirm, setConfirm] = useState(false);

  useEffect(() => {
    if (!open) return;
    setConfirm(false);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "Tab" && dialogRef.current) {
        const focusables = dialogRef.current.querySelectorAll<HTMLElement>(
          'a, button, [tabindex]:not([tabindex="-1"])',
        );
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener("keydown", onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    // focus first button
    requestAnimationFrame(() => {
      dialogRef.current?.querySelector<HTMLElement>("a, button")?.focus();
    });
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [open, onClose]);

  if (!open || !semester) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="locked-semester-title"
      className="fixed inset-0 z-[200] flex items-center justify-center px-3 sm:px-4"
    >
      <div
        aria-hidden
        onClick={onClose}
        className="absolute inset-0 bg-background/70 backdrop-blur-sm animate-in fade-in duration-200"
      />
      <div
        ref={dialogRef}
        className="relative w-full max-w-md rounded-2xl border border-glass-border bg-popover p-6 text-popover-foreground shadow-[0_24px_80px_-20px_rgb(0_0_0/0.55)] animate-in fade-in zoom-in-95 duration-200 sm:p-7"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Fermer"
          className="absolute right-3 top-3 inline-flex size-8 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <X className="size-4" />
        </button>

        {!authenticated ? (
          <div className="flex flex-col items-center text-center">
          <span className="inline-flex size-11 items-center justify-center rounded-full bg-primary/10 text-primary">
            <Lock className="size-5" strokeWidth={1.75} />
          </span>
          <h2
            id="locked-semester-title"
            className="mt-4 text-lg font-semibold text-foreground sm:text-xl"
          >
            {semester.name} verrouillé
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Connectez-vous pour consulter vos accès ou commencer votre inscription.
          </p>

          <div className="mt-6 flex w-full flex-col gap-2 sm:flex-row">
            <ActionLink to="/connexion" size="md" className="w-full">
              Se connecter
            </ActionLink>
            <ActionLink to="/inscription" variant="ghost" size="md" className="w-full">
              S'inscrire
            </ActionLink>
          </div>

          <p className="mt-5 text-xs text-muted-foreground">
            Après votre connexion, vous pourrez voir vos semestres activés et demander l'accès aux
            autres contenus.
          </p>
          </div>
        ) : !confirm ? (
          <div className="flex flex-col">
            <span className="inline-flex size-11 items-center justify-center self-center rounded-full bg-primary/10 text-primary">
              <Lock className="size-5" strokeWidth={1.75} />
            </span>
            <h2
              id="locked-semester-title"
              className="mt-4 text-center text-lg font-semibold text-foreground sm:text-xl"
            >
              {semester.name}
            </h2>
            <p className="mt-2 text-center text-sm text-muted-foreground">
              Vous n'avez pas encore accès à ce semestre.
            </p>

            <ul className="mt-5 grid grid-cols-2 gap-2">
              {INCLUDED_CONTENT.map(({ icon: Icon, label }) => (
                <li
                  key={label}
                  className="flex items-center gap-2 rounded-xl border border-glass-border bg-secondary/40 px-3 py-2 text-sm text-foreground"
                >
                  <Icon className="size-4 text-primary" strokeWidth={1.75} aria-hidden />
                  {label}
                </li>
              ))}
            </ul>

            <div className="mt-6">
              <ActionButton onClick={() => setConfirm(true)} size="md" className="w-full">
                Acheter
              </ActionButton>
            </div>
          </div>
        ) : (
          <div className="flex flex-col text-center">
            <span className="inline-flex size-11 items-center justify-center self-center rounded-full bg-primary/10 text-primary">
              <Instagram className="size-5" strokeWidth={1.75} />
            </span>
            <h2
              id="locked-semester-title"
              className="mt-4 text-lg font-semibold text-foreground sm:text-xl"
            >
              Finaliser l'achat sur Instagram
            </h2>
            <p className="mt-2 text-sm text-muted-foreground">
              Vous allez être redirigé vers nos DM Instagram pour finaliser votre achat. Votre
              accès sera activé après vérification du paiement.
            </p>
            <a
              href={INSTAGRAM_DM_URL}
              target="_blank"
              rel="noreferrer"
              onClick={() => setTimeout(onClose, 100)}
              className="mt-6 inline-flex h-11 w-full items-center justify-center gap-2 rounded-full bg-primary px-6 text-sm font-medium text-primary-foreground transition-all duration-300 hover:-translate-y-0.5"
            >
              <Instagram className="size-4" aria-hidden />
              Continuer vers Instagram
            </a>
          </div>
        )}
      </div>
    </div>
  );
}