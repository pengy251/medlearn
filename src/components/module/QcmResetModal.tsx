import { RotateCcw, X } from "lucide-react";
import { useEffect } from "react";

type Props = {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  message?: string;
};

export function QcmResetModal({ open, onClose, onConfirm, message }: Props) {

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center px-4">
      <div
        onClick={onClose}
        aria-hidden
        className="absolute inset-0 bg-background/70 backdrop-blur-sm"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Confirmation de réinitialisation"
        className="relative w-full max-w-sm rounded-2xl border border-glass-border bg-card p-6 shadow-2xl"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Fermer"
          className="absolute right-3 top-3 rounded-full p-1.5 text-muted-foreground hover:text-foreground"
        >
          <X className="size-4" />
        </button>
        <p className="pr-6 text-sm text-foreground">
          {message ?? "Remettre tous les QCM de ce cours à zéro ?"}
        </p>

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