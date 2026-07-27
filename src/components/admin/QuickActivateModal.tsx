import { useState } from "react";
import { Modal, BtnPrimary, BtnGhost } from "./Modal";
import { Field, inputCls } from "./AdminUI";
import { setSemesterAccess, setEbookAccess, setFormationAccess, type SemesterPlan } from "@/lib/admin-data";
import { SEMESTERS } from "@/lib/semesters";
import { EBOOKS } from "@/lib/ebooks";
import { FORMATIONS } from "@/lib/formations";

type ProductType = "semester" | "ebook" | "formation";

export function QuickActivateModal({
  open,
  onClose,
  userId,
}: {
  open: boolean;
  onClose: () => void;
  userId: string;
}) {
  const [type, setType] = useState<ProductType>("semester");
  const [semId, setSemId] = useState("s5");
  const [plan, setPlan] = useState<SemesterPlan>("qcm_only");
  const [ebookId, setEbookId] = useState(EBOOKS[0]?.id ?? "");
  const [formationId, setFormationId] = useState(FORMATIONS[0]?.id ?? "");

  const confirm = () => {
    if (type === "semester") setSemesterAccess(userId, semId, plan);
    else if (type === "ebook") {
      const eb = EBOOKS.find((e) => e.id === ebookId);
      setEbookAccess(userId, ebookId, "unlocked", eb?.title);
    } else {
      const f = FORMATIONS.find((f) => f.id === formationId);
      setFormationAccess(userId, formationId, "unlocked", f?.title);
    }
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Activer un accès"
      footer={
        <>
          <BtnGhost onClick={onClose}>Annuler</BtnGhost>
          <BtnPrimary onClick={confirm}>Confirmer l'activation</BtnPrimary>
        </>
      }
    >
      <div className="space-y-4">
        <Field label="Type de produit">
          <div className="flex flex-wrap gap-2">
            {(["semester", "ebook", "formation"] as ProductType[]).map((t) => (
              <label key={t} className="inline-flex items-center gap-2 rounded-full border border-glass-border bg-background px-3 py-1.5 text-sm">
                <input type="radio" checked={type === t} onChange={() => setType(t)} />
                {t === "semester" ? "Semestre" : t === "ebook" ? "E-book" : "Formation"}
              </label>
            ))}
          </div>
        </Field>

        {type === "semester" && (
          <>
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
                    <input type="radio" checked={plan === p} onChange={() => setPlan(p)} />
                    {p === "qcm_only" ? "QCM uniquement" : "Accès complet"}
                  </label>
                ))}
              </div>
            </Field>
          </>
        )}

        {type === "ebook" && (
          <Field label="E-book">
            <select className={inputCls} value={ebookId} onChange={(e) => setEbookId(e.target.value)}>
              {EBOOKS.map((e) => (
                <option key={e.id} value={e.id}>
                  {e.title}
                </option>
              ))}
            </select>
          </Field>
        )}

        {type === "formation" && (
          <Field label="Formation">
            <select className={inputCls} value={formationId} onChange={(e) => setFormationId(e.target.value)}>
              {FORMATIONS.map((f) => (
                <option key={f.id} value={f.id}>
                  {f.title}
                </option>
              ))}
            </select>
          </Field>
        )}
      </div>
    </Modal>
  );
}