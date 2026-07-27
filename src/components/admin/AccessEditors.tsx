import { useState } from "react";
import { Modal, BtnPrimary, BtnGhost, BtnDanger } from "./Modal";
import { Field, inputCls, PlanBadge, StateBadge } from "./AdminUI";
import {
  setSemesterAccess,
  setEbookAccess,
  setFormationAccess,
  listSemesterAccess,
  listEbookAccess,
  listFormationAccess,
  useAdminData,
  type SemesterPlan,
} from "@/lib/admin-data";
import { SEMESTERS } from "@/lib/semesters";
import { EBOOKS } from "@/lib/ebooks";
import { FORMATIONS } from "@/lib/formations";

export function SemesterAccessEditor({ userId }: { userId: string }) {
  const accesses = useAdminData(() => listSemesterAccess(userId));
  const [semId, setSemId] = useState("s5");
  const [plan, setPlan] = useState<SemesterPlan>("qcm_only");
  const [confirm, setConfirm] = useState<{ semId: string } | null>(null);

  const activate = () => setSemesterAccess(userId, semId, plan);

  return (
    <div className="space-y-4">
      <div className="grid gap-3 rounded-xl border border-glass-border bg-glass p-4 sm:grid-cols-[1fr_1fr_auto]">
        <Field label="Semestre">
          <select className={inputCls} value={semId} onChange={(e) => setSemId(e.target.value)}>
            {SEMESTERS.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Plan d'accès">
          <div className="flex flex-wrap gap-2 text-sm">
            {(["qcm_only", "full"] as const).map((p) => (
              <label key={p} className="inline-flex items-center gap-2 rounded-full border border-glass-border bg-background px-3 py-1.5">
                <input type="radio" name={`plan-${userId}`} checked={plan === p} onChange={() => setPlan(p)} />
                {p === "qcm_only" ? "QCM uniquement" : "Accès complet"}
              </label>
            ))}
          </div>
        </Field>
        <div className="flex items-end">
          <BtnPrimary onClick={activate}>Activer l'accès</BtnPrimary>
        </div>
      </div>

      <ul className="divide-y divide-glass-border overflow-hidden rounded-xl border border-glass-border">
        {SEMESTERS.map((s) => {
          const a = accesses.find((x) => x.semesterId === s.id);
          const current: SemesterPlan = a?.accessPlan ?? "none";
          return (
            <li key={s.id} className="flex flex-wrap items-center justify-between gap-3 bg-background/40 px-4 py-2.5 text-sm">
              <div className="flex items-center gap-3">
                <span className="font-medium">{s.name}</span>
                <PlanBadge plan={current} />
              </div>
              <div className="flex flex-wrap gap-2">
                {current !== "qcm_only" && (
                  <BtnGhost onClick={() => setSemesterAccess(userId, s.id, "qcm_only")}>QCM uniquement</BtnGhost>
                )}
                {current !== "full" && (
                  <BtnGhost onClick={() => setSemesterAccess(userId, s.id, "full")}>Accès complet</BtnGhost>
                )}
                {current !== "none" && (
                  <BtnDanger onClick={() => setConfirm({ semId: s.id })}>Retirer</BtnDanger>
                )}
              </div>
            </li>
          );
        })}
      </ul>

      <Modal
        open={!!confirm}
        onClose={() => setConfirm(null)}
        title="Retirer l'accès"
        footer={
          <>
            <BtnGhost onClick={() => setConfirm(null)}>Annuler</BtnGhost>
            <BtnDanger
              onClick={() => {
                if (confirm) setSemesterAccess(userId, confirm.semId, "none");
                setConfirm(null);
              }}
            >
              Retirer
            </BtnDanger>
          </>
        }
      >
        <p className="text-sm text-muted-foreground">
          L'étudiant perdra l'accès à ce semestre. Cette action est enregistrée dans l'historique.
        </p>
      </Modal>
    </div>
  );
}

export function EbookAccessEditor({ userId }: { userId: string }) {
  const accesses = useAdminData(() => listEbookAccess(userId));
  return (
    <ul className="divide-y divide-glass-border overflow-hidden rounded-xl border border-glass-border">
      {EBOOKS.map((e) => {
        const a = accesses.find((x) => x.ebookId === e.id);
        const state = a?.accessState ?? "locked";
        return (
          <li key={e.id} className="flex flex-wrap items-center justify-between gap-3 bg-background/40 px-4 py-2.5 text-sm">
            <div className="flex items-center gap-3">
              <span className="font-medium">{e.title}</span>
              <StateBadge state={state} />
            </div>
            <div className="flex gap-2">
              {state === "locked" ? (
                <BtnPrimary onClick={() => setEbookAccess(userId, e.id, "unlocked", e.title)}>Activer</BtnPrimary>
              ) : (
                <BtnDanger onClick={() => setEbookAccess(userId, e.id, "locked", e.title)}>Retirer</BtnDanger>
              )}
            </div>
          </li>
        );
      })}
    </ul>
  );
}

export function FormationAccessEditor({ userId }: { userId: string }) {
  const accesses = useAdminData(() => listFormationAccess(userId));
  return (
    <ul className="divide-y divide-glass-border overflow-hidden rounded-xl border border-glass-border">
      {FORMATIONS.map((f) => {
        const a = accesses.find((x) => x.formationId === f.id);
        const state = a?.accessState ?? "locked";
        return (
          <li key={f.id} className="flex flex-wrap items-center justify-between gap-3 bg-background/40 px-4 py-2.5 text-sm">
            <div className="flex items-center gap-3">
              <span className="font-medium">{f.title}</span>
              <StateBadge state={state} />
            </div>
            <div className="flex gap-2">
              {state === "locked" ? (
                <BtnPrimary onClick={() => setFormationAccess(userId, f.id, "unlocked", f.title)}>Activer</BtnPrimary>
              ) : (
                <BtnDanger onClick={() => setFormationAccess(userId, f.id, "locked", f.title)}>Retirer</BtnDanger>
              )}
            </div>
          </li>
        );
      })}
    </ul>
  );
}