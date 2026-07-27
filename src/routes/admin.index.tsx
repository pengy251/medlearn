import { createFileRoute } from "@tanstack/react-router";

import { PageHeader, StatCard, Card, MockNotice, Badge } from "@/components/admin/AdminUI";
import { listUsers, listHistory, useAdminData } from "@/lib/admin-data";
import { EBOOKS } from "@/lib/ebooks";
import { FORMATIONS } from "@/lib/formations";
import { SEMESTERS } from "@/lib/semesters";

export const Route = createFileRoute("/admin/")({
  component: AdminOverview,
});

function AdminOverview() {
  const users = useAdminData(listUsers);
  const history = useAdminData(() => listHistory());
  const activeUsers = users.filter((u) => u.status === "Actif").length;

  return (
    <div className="min-w-0">
      <PageHeader title="Vue d'ensemble" subtitle="Résumé de l'activité MedLearn — données de démonstration." />
      <MockNotice />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <StatCard label="Utilisateurs" value={users.length} hint="Comptes enregistrés" />
        <StatCard label="Utilisateurs actifs" value={activeUsers} hint="Statut Actif" />
        <StatCard label="Semestres publiés" value={SEMESTERS.length} hint="Placeholders S1 à S10" />
        <StatCard label="E-books publiés" value={EBOOKS.length} />
        <StatCard label="Formations publiées" value={FORMATIONS.length} />
        <StatCard label="Activations récentes" value={history.length} />
      </div>

      <div className="mt-8">
        <h2 className="mb-3 text-sm font-medium uppercase tracking-[0.14em] text-muted-foreground">Activité récente</h2>
        <Card>
          <ul className="divide-y divide-glass-border text-sm">
            {history.slice(0, 8).map((h) => (
              <li key={h.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                <div>
                  <p className="font-medium">
                    {h.action} — {h.productLabel}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {h.previousState} → {h.newState} · {new Date(h.timestamp).toLocaleString("fr-FR")}
                  </p>
                </div>
                <Badge tone="info">{h.productType}</Badge>
              </li>
            ))}
            {history.length === 0 && <li className="py-3 text-muted-foreground">Aucune activité pour l'instant.</li>}
          </ul>
        </Card>
      </div>
    </div>
  );
}

