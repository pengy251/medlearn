import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";

import { PageHeader, Card, MockNotice, Badge, inputCls, Field } from "@/components/admin/AdminUI";
import { BtnPrimary } from "@/components/admin/Modal";
import {
  listUsers,
  listHistory,
  setSemesterAccess,
  setEbookAccess,
  setFormationAccess,
  useAdminData,
  type SemesterPlan,
} from "@/lib/admin-data";
import { SEMESTERS } from "@/lib/semesters";
import { EBOOKS } from "@/lib/ebooks";
import { FORMATIONS } from "@/lib/formations";

type Product = "semester" | "ebook" | "formation";

export const Route = createFileRoute("/admin/activations")({
  component: ActivationsPage,
});

function ActivationsPage() {
  const users = useAdminData(listUsers);
  const history = useAdminData(() => listHistory());
  const [userId, setUserId] = useState(users[0]?.id ?? "");
  const [product, setProduct] = useState<Product>("semester");
  const [semId, setSemId] = useState("s5");
  const [plan, setPlan] = useState<SemesterPlan>("qcm_only");
  const [ebookId, setEbookId] = useState(EBOOKS[0]?.id ?? "");
  const [formationId, setFormationId] = useState(FORMATIONS[0]?.id ?? "");

  const activate = () => {
    if (!userId) return;
    if (product === "semester") setSemesterAccess(userId, semId, plan);
    else if (product === "ebook") setEbookAccess(userId, ebookId, "unlocked", EBOOKS.find((e) => e.id === ebookId)?.title);
    else setFormationAccess(userId, formationId, "unlocked", FORMATIONS.find((f) => f.id === formationId)?.title);
  };

  return (
    <div className="min-w-0">
      <PageHeader title="Activations" subtitle="Gérez centralement les accès semestres, e-books et formations." />
      <MockNotice />

      <Card className="mb-6">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <Field label="Utilisateur">
            <select className={inputCls} value={userId} onChange={(e) => setUserId(e.target.value)}>
              {users.map((u) => <option key={u.id} value={u.id}>{u.username}</option>)}
            </select>
          </Field>
          <Field label="Produit">
            <select className={inputCls} value={product} onChange={(e) => setProduct(e.target.value as Product)}>
              <option value="semester">Semestre</option>
              <option value="ebook">E-book</option>
              <option value="formation">Formation</option>
            </select>
          </Field>
          {product === "semester" && (
            <>
              <Field label="Semestre">
                <select className={inputCls} value={semId} onChange={(e) => setSemId(e.target.value)}>
                  {SEMESTERS.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
                </select>
              </Field>
              <Field label="Plan">
                <select className={inputCls} value={plan} onChange={(e) => setPlan(e.target.value as SemesterPlan)}>
                  <option value="qcm_only">QCM uniquement</option>
                  <option value="full">Accès complet</option>
                  <option value="none">Aucun accès</option>
                </select>
              </Field>
            </>
          )}
          {product === "ebook" && (
            <Field label="E-book">
              <select className={inputCls} value={ebookId} onChange={(e) => setEbookId(e.target.value)}>
                {EBOOKS.map((e) => <option key={e.id} value={e.id}>{e.title}</option>)}
              </select>
            </Field>
          )}
          {product === "formation" && (
            <Field label="Formation">
              <select className={inputCls} value={formationId} onChange={(e) => setFormationId(e.target.value)}>
                {FORMATIONS.map((f) => <option key={f.id} value={f.id}>{f.title}</option>)}
              </select>
            </Field>
          )}
        </div>
        <div className="mt-4">
          <BtnPrimary onClick={activate}>Activer l'accès</BtnPrimary>
        </div>
      </Card>

      <h2 className="mb-2 text-sm font-medium uppercase tracking-[0.14em] text-muted-foreground">Historique</h2>
      <Card>
        <ul className="divide-y divide-glass-border text-sm">
          {history.map((h) => {
            const user = users.find((u) => u.id === h.userId);
            return (
              <li key={h.id} className="flex flex-wrap items-center justify-between gap-2 py-3">
                <div>
                  <p className="font-medium">{h.action} — {h.productLabel}</p>
                  <p className="text-xs text-muted-foreground">
                    {user?.username ?? h.userId} · {h.previousState} → {h.newState} · {new Date(h.timestamp).toLocaleString("fr-FR")} · {h.admin}
                  </p>
                </div>
                <Badge tone="info">{h.productType}</Badge>
              </li>
            );
          })}
          {history.length === 0 && <li className="py-3 text-muted-foreground">Aucun événement.</li>}
        </ul>
      </Card>
    </div>
  );
}