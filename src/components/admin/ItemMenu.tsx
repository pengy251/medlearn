import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { MoreVertical } from "lucide-react";
import { toast } from "sonner";

import { Modal, BtnGhost, BtnDanger, BtnPrimary } from "./Modal";
import { inputCls } from "./AdminUI";
import { useAdminMock } from "@/lib/admin-auth";
import {
  archiveItem,
  deleteItem,
  HIGH_RISK_TYPES,
  TYPE_LABELS,
  type LifecycleTarget,
} from "@/lib/admin-lifecycle";

export type ChildCount = { label: string; count: number };

/** Anchor the portalled menu to its button, flipping/clamping to stay on screen. */
function computePos(btn: HTMLElement | null, menu: HTMLElement | null) {
  const rect = btn?.getBoundingClientRect();
  if (!rect) return null;
  const h = menu?.offsetHeight ?? 96;
  const below = rect.bottom + 4;
  const top = below + h > window.innerHeight - 8 ? Math.max(8, rect.top - h - 4) : below;
  return { top, left: Math.max(8, Math.min(rect.right - 208, window.innerWidth - 216)) };
}

/**
 * Three-dot actions menu shared by every admin content item.
 * Temporary local development persistence — replace with Supabase.
 */
export function ItemMenu({
  target,
  onEdit,
  onDuplicate,
  removeLocal,
  children: childCounts = [],
  warnings = [],
  previewTo,
  onDeleted,
  archivable = true,
}: {
  target: LifecycleTarget;
  onEdit?: () => void;
  onDuplicate?: () => void;
  /** Concrete store removal for locally created items. */
  removeLocal?: () => void;
  children?: ChildCount[];
  warnings?: string[];
  previewTo?: string;
  onDeleted?: () => void;
  archivable?: boolean;
}) {
  const { isAdmin } = useAdminMock();
  const [open, setOpen] = useState(false);
  const [pos, setPos] = useState<{ top: number; left: number } | null>(null);
  const [confirming, setConfirming] = useState(false);
  // Return focus to the actions button once the confirmation dialog closes.
  const closeConfirm = () => {
    setConfirming(false);
    requestAnimationFrame(() => btnRef.current?.focus());
  };
  const wrapRef = useRef<HTMLDivElement>(null);
  const btnRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDoc = (e: MouseEvent) => {
      const t = e.target as Node;
      if (!wrapRef.current?.contains(t) && !menuRef.current?.contains(t)) setOpen(false);
    };
    // Keep the portalled menu anchored instead of closing it on scroll/resize.
    const reposition = () => {
      const next = computePos(btnRef.current, menuRef.current);
      if (next) setPos(next);
    };
    document.addEventListener("mousedown", onDoc);
    window.addEventListener("scroll", reposition, true);
    window.addEventListener("resize", reposition);
    return () => {
      document.removeEventListener("mousedown", onDoc);
      window.removeEventListener("scroll", reposition, true);
      window.removeEventListener("resize", reposition);
    };
  }, [open]);

  if (!isAdmin) return null;

  const label = TYPE_LABELS[target.type];

  const toggle = () => {
    const next = computePos(btnRef.current, null);
    if (next) setPos(next);
    setOpen((v) => !v);
  };

  return (
    <div ref={wrapRef} className="relative">
      <button
        ref={btnRef}
        type="button"
        aria-label={`Actions pour ${target.title}`}
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          toggle();
        }}
        className="inline-flex size-8 items-center justify-center rounded-full border border-glass-border bg-glass text-muted-foreground transition hover:border-primary/50 hover:text-primary"
      >
        <MoreVertical className="size-4" />
      </button>

      {open && pos &&
        createPortal(
        <div
          ref={menuRef}
          role="menu"
          style={{ top: pos.top, left: pos.left }}
          className="fixed z-[90] w-52 overflow-hidden rounded-xl border border-glass-border bg-background p-1 shadow-2xl"
        >

          {onEdit && <MenuItem onClick={() => { setOpen(false); onEdit(); }}>Modifier</MenuItem>}
          {onDuplicate && (
            <MenuItem
              onClick={() => {
                setOpen(false);
                onDuplicate();
                toast.success("Contenu dupliqué");
              }}
            >
              Dupliquer
            </MenuItem>
          )}
          {previewTo && (
            <a
              role="menuitem"
              href={previewTo}
              target="_blank"
              rel="noreferrer"
              onClick={(e) => e.stopPropagation()}
              className="block rounded-lg px-3 py-2 text-left text-sm text-muted-foreground hover:bg-primary/10 hover:text-primary"
            >
              Prévisualiser
            </a>
          )}
          {archivable && (
            <MenuItem
              onClick={() => {
                setOpen(false);
                archiveItem(target);
                toast.success("Contenu archivé", {
                  description: `${label} « ${target.title} » n'est plus visible par les étudiants.`,
                });
              }}
            >
              Archiver
            </MenuItem>
          )}
          <MenuItem
            danger
            onClick={() => {
              setOpen(false);
              setConfirming(true);
            }}
          >
            Supprimer
          </MenuItem>
        </div>,
        document.body,
      )}

      <DeleteConfirmModal
        open={confirming}
        onClose={closeConfirm}
        target={target}
        childCounts={childCounts}
        warnings={warnings}
        onConfirm={() => {
          deleteItem(target, removeLocal);
          closeConfirm();
          onDeleted?.();
          toast.success("Contenu supprimé définitivement", {
            description: `${label} « ${target.title} » a été supprimé.`,
          });
        }}
      />
    </div>
  );
}

function MenuItem({
  children,
  onClick,
  danger,
}: {
  children: React.ReactNode;
  onClick: () => void;
  danger?: boolean;
}) {
  return (
    <button
      type="button"
      role="menuitem"
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        onClick();
      }}
      className={
        danger
          ? "block w-full rounded-lg px-3 py-2 text-left text-sm text-destructive hover:bg-destructive/10"
          : "block w-full rounded-lg px-3 py-2 text-left text-sm text-muted-foreground hover:bg-primary/10 hover:text-primary"
      }
    >
      {children}
    </button>
  );
}

export function DeleteConfirmModal({
  open,
  onClose,
  target,
  childCounts = [],
  warnings = [],
  onConfirm,
}: {
  open: boolean;
  onClose: () => void;
  target: LifecycleTarget;
  childCounts?: ChildCount[];
  warnings?: string[];
  onConfirm: () => void;
}) {
  const [typed, setTyped] = useState("");
  useEffect(() => {
    if (open) setTyped("");
  }, [open]);

  const needsTyping = HIGH_RISK_TYPES.includes(target.type);
  const ok = !needsTyping || typed.trim() === target.title.trim();
  const nonEmpty = childCounts.filter((c) => c.count > 0);

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Supprimer définitivement ?"
      footer={
        <>
          <BtnGhost onClick={onClose}>Annuler</BtnGhost>
          <BtnDanger disabled={!ok} onClick={onConfirm}>
            Supprimer définitivement
          </BtnDanger>
        </>
      }
    >
      <div className="space-y-3 text-sm">
        <p>
          <span className="text-muted-foreground">{TYPE_LABELS[target.type]} :</span>{" "}
          <span className="font-medium">{target.title}</span>
        </p>
        {target.path && <p className="text-xs text-muted-foreground">{target.path}</p>}

        {nonEmpty.length > 0 && (
          <div className="rounded-xl border border-destructive/30 bg-destructive/5 p-3">
            <p className="text-xs font-medium text-destructive">Contenus liés supprimés en cascade :</p>
            <ul className="mt-1 list-inside list-disc text-xs text-muted-foreground">
              {nonEmpty.map((c) => (
                <li key={c.label}>
                  {c.count} {c.label}
                </li>
              ))}
            </ul>
          </div>
        )}

        {warnings.length > 0 && (
          <ul className="list-inside list-disc rounded-xl border border-amber-500/30 bg-amber-500/5 p-3 text-xs text-amber-600">
            {warnings.map((w) => (
              <li key={w}>{w}</li>
            ))}
          </ul>
        )}

        <p className="text-xs text-muted-foreground">
          Cette action est irréversible. Pour conserver le contenu sans l'afficher aux étudiants,
          utilisez plutôt « Archiver » — un élément archivé est restaurable depuis /admin/archives.
        </p>

        {needsTyping && (
          <label className="flex flex-col gap-1.5">
            <span className="text-xs text-muted-foreground">
              Tapez « {target.title} » pour confirmer
            </span>
            <input className={inputCls} value={typed} onChange={(e) => setTyped(e.target.value)} />
          </label>
        )}
      </div>
    </Modal>
  );
}

/** Small inline "Archiver" button used where a full menu is overkill. */
export function ArchiveButton({ target }: { target: LifecycleTarget }) {
  return (
    <BtnPrimary
      onClick={() => {
        archiveItem(target);
        toast.success("Contenu archivé");
      }}
    >
      Archiver
    </BtnPrimary>
  );
}
