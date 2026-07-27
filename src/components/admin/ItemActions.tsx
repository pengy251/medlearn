import { useState } from "react";
import { Modal, BtnGhost, BtnDanger } from "./Modal";

export function ItemActions({
  onEdit,
  onDuplicate,
  onHide,
  onPublish,
  onMove,
  onDelete,
  previewTo,
}: {
  onEdit?: () => void;
  onDuplicate?: () => void;
  onHide?: () => void;
  onPublish?: () => void;
  onMove?: () => void;
  onDelete?: () => void;
  previewTo?: string;
}) {
  const [confirming, setConfirming] = useState(false);
  return (
    <div className="mt-3 flex flex-wrap gap-2 text-xs">
      <ActionBtn onClick={onEdit}>Éditer</ActionBtn>
      <ActionBtn onClick={onDuplicate}>Dupliquer</ActionBtn>
      <ActionBtn onClick={onHide}>Masquer</ActionBtn>
      <ActionBtn onClick={onPublish}>Publier</ActionBtn>
      <ActionBtn onClick={onMove}>Déplacer</ActionBtn>
      {previewTo && (
        <a
          href={previewTo}
          target="_blank"
          rel="noreferrer"
          onClick={(e) => e.stopPropagation()}
          className="rounded-full border border-glass-border bg-glass px-2.5 py-1 text-muted-foreground hover:border-primary/50 hover:text-primary"
        >
          Prévisualiser
        </a>
      )}
      {onDelete && (
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            setConfirming(true);
          }}
          className="rounded-full border border-destructive/40 bg-destructive/10 px-2.5 py-1 text-destructive hover:bg-destructive/20"
        >
          Supprimer
        </button>
      )}
      <Modal
        open={confirming}
        onClose={() => setConfirming(false)}
        title="Confirmer la suppression"
        footer={
          <>
            <BtnGhost onClick={() => setConfirming(false)}>Annuler</BtnGhost>
            <BtnDanger
              onClick={() => {
                onDelete?.();
                setConfirming(false);
              }}
            >
              Supprimer
            </BtnDanger>
          </>
        }
      >
        <p className="text-sm text-muted-foreground">Cette action est définitive dans la démo locale.</p>
      </Modal>
    </div>
  );
}

function ActionBtn({ children, onClick }: { children: React.ReactNode; onClick?: () => void }) {
  if (!onClick) return null;
  return (
    <button
      type="button"
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        onClick();
      }}
      className="rounded-full border border-glass-border bg-glass px-2.5 py-1 text-muted-foreground hover:border-primary/50 hover:text-primary"
    >
      {children}
    </button>
  );
}