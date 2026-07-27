import { Link, createFileRoute, useParams } from "@tanstack/react-router";

import { PageHeader, Card, StatusPill, MockNotice, Badge } from "@/components/admin/AdminUI";
import { BtnGhost } from "@/components/admin/Modal";
import {
  SemesterAccessEditor,
  EbookAccessEditor,
  FormationAccessEditor,
} from "@/components/admin/AccessEditors";
import {
  getUser,
  updateUser,
  listHistory,
  useAdminData,
  listSemesterAccess,
  listEbookAccess,
  listFormationAccess,
} from "@/lib/admin-data";

export const Route = createFileRoute("/admin/utilisateurs/$userId")({
  component: UserProfile,
});

function UserProfile() {
  const { userId } = useParams({ from: "/admin/utilisateurs/$userId" });
  const user = useAdminData(() => getUser(userId));
  const history = useAdminData(() => listHistory(userId));
  const sem = useAdminData(() => listSemesterAccess(userId));
  const eb = useAdminData(() => listEbookAccess(userId));
  const form = useAdminData(() => listFormationAccess(userId));

  if (!user) {
    return (
      <div>
        <PageHeader title="Utilisateur introuvable" />
        <Link to="/admin/utilisateurs" className="text-sm text-primary">← Retour à la liste</Link>
      </div>
    );
  }

  const active =
    sem.filter((a) => a.accessPlan !== "none").length +
    eb.filter((a) => a.accessState === "unlocked").length +
    form.filter((a) => a.accessState === "unlocked").length;

  return (
    <div className="min-w-0">
      <div className="mb-4 text-xs text-muted-foreground">
        <Link to="/admin/utilisateurs" className="hover:text-primary">Utilisateurs</Link>
        <span className="mx-1">/</span>
        <span>{user.username}</span>
      </div>
      <PageHeader
        title={user.username}
        subtitle={user.gmail}
        actions={
          <>
            <BtnGhost
              onClick={() =>
                updateUser(user.id, { status: user.status === "Suspendu" ? "Actif" : "Suspendu" })
              }
            >
              {user.status === "Suspendu" ? "Réactiver le compte" : "Suspendre le compte"}
            </BtnGhost>
          </>
        }
      />
      <MockNotice />

      <div className="grid gap-4 lg:grid-cols-[280px_1fr]">
        <Card>
          <div className="flex flex-col items-center gap-3 text-center">
            <img src={user.avatarUrl} alt="" className="size-20 rounded-full" />
            <div>
              <p className="font-semibold">{user.username}</p>
              <p className="text-xs text-muted-foreground">{user.gmail}</p>
            </div>
            <StatusPill status={user.status} />
          </div>
          <dl className="mt-5 space-y-2 text-sm">
            <div className="flex justify-between gap-2"><dt className="text-muted-foreground">Faculté</dt><dd className="text-right">{user.faculty}</dd></div>
            <div className="flex justify-between gap-2"><dt className="text-muted-foreground">Année</dt><dd>{user.year}</dd></div>
            <div className="flex justify-between gap-2"><dt className="text-muted-foreground">Inscription</dt><dd>{new Date(user.registeredAt).toLocaleDateString("fr-FR")}</dd></div>
            <div className="flex justify-between gap-2"><dt className="text-muted-foreground">Dernière activité</dt><dd>{new Date(user.lastActivityAt).toLocaleDateString("fr-FR")}</dd></div>
            <div className="flex justify-between gap-2"><dt className="text-muted-foreground">Accès actifs</dt><dd className="font-medium text-primary">{active}</dd></div>
          </dl>
        </Card>

        <div className="space-y-6">
          <section>
            <h2 className="mb-2 text-sm font-medium uppercase tracking-[0.14em] text-muted-foreground">Semestres</h2>
            <SemesterAccessEditor userId={user.id} />
          </section>
          <section>
            <h2 className="mb-2 text-sm font-medium uppercase tracking-[0.14em] text-muted-foreground">E-books</h2>
            <EbookAccessEditor userId={user.id} />
          </section>
          <section>
            <h2 className="mb-2 text-sm font-medium uppercase tracking-[0.14em] text-muted-foreground">Formations</h2>
            <FormationAccessEditor userId={user.id} />
          </section>
          <section>
            <h2 className="mb-2 text-sm font-medium uppercase tracking-[0.14em] text-muted-foreground">Historique d'activité</h2>
            <Card>
              <ul className="divide-y divide-glass-border text-sm">
                {history.map((h) => (
                  <li key={h.id} className="flex flex-wrap items-center justify-between gap-2 py-3">
                    <div>
                      <p className="font-medium">{h.action} — {h.productLabel}</p>
                      <p className="text-xs text-muted-foreground">{h.previousState} → {h.newState} · par {h.admin} · {new Date(h.timestamp).toLocaleString("fr-FR")}</p>
                    </div>
                    <Badge tone="info">{h.productType}</Badge>
                  </li>
                ))}
                {history.length === 0 && <li className="py-3 text-muted-foreground">Aucun événement.</li>}
              </ul>
            </Card>
          </section>
        </div>
      </div>
    </div>
  );
}