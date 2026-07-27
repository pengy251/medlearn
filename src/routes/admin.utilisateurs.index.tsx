import { useMemo, useState } from "react";
import { Link, createFileRoute } from "@tanstack/react-router";

import { PageHeader, Card, MockNotice, StatusPill, inputCls, EmptyState } from "@/components/admin/AdminUI";
import { BtnGhost, BtnPrimary } from "@/components/admin/Modal";
import { QuickActivateModal } from "@/components/admin/QuickActivateModal";
import {
  listUsers,
  listSemesterAccess,
  listEbookAccess,
  listFormationAccess,
  updateUser,
  useAdminData,
} from "@/lib/admin-data";

type Filter = "all" | "no_access" | "active" | "suspended" | "new";

export const Route = createFileRoute("/admin/utilisateurs/")({
  component: UsersTable,
});

function UsersTable() {
  const users = useAdminData(listUsers);
  const sem = useAdminData(() => listSemesterAccess());
  const eb = useAdminData(() => listEbookAccess());
  const form = useAdminData(() => listFormationAccess());
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const [activateUser, setActivateUser] = useState<string | null>(null);

  const productsFor = (uid: string) =>
    sem.filter((a) => a.userId === uid && a.accessPlan !== "none").length +
    eb.filter((a) => a.userId === uid && a.accessState === "unlocked").length +
    form.filter((a) => a.userId === uid && a.accessState === "unlocked").length;

  const filtered = useMemo(() => {
    const term = q.toLowerCase();
    return users.filter((u) => {
      const hits =
        !term ||
        u.username.toLowerCase().includes(term) ||
        u.gmail.toLowerCase().includes(term) ||
        u.faculty.toLowerCase().includes(term);
      if (!hits) return false;
      const products = productsFor(u.id);
      switch (filter) {
        case "active":
          return u.status === "Actif";
        case "suspended":
          return u.status === "Suspendu";
        case "no_access":
          return products === 0;
        case "new":
          return Date.now() - new Date(u.registeredAt).getTime() < 1000 * 60 * 60 * 24 * 30;
        default:
          return true;
      }
    });
  }, [users, q, filter, sem, eb, form]);

  return (
    <div className="min-w-0">
      <PageHeader
        title="Utilisateurs"
        subtitle="Recherchez, filtrez et gérez les comptes étudiants."
      />
      <MockNotice />
      <Card className="mb-4">
        <div className="flex flex-wrap items-center gap-3">
          <input
            className={inputCls + " max-w-xs"}
            placeholder="Rechercher par nom, Gmail ou faculté"
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
          <div className="flex flex-wrap gap-2 text-xs">
            {([
              ["all", "Tous"],
              ["no_access", "Sans accès"],
              ["active", "Actifs"],
              ["suspended", "Suspendus"],
              ["new", "Nouveaux"],
            ] as [Filter, string][]).map(([k, l]) => (
              <button
                key={k}
                type="button"
                onClick={() => setFilter(k)}
                className={`rounded-full border px-3 py-1.5 ${filter === k ? "border-primary bg-primary/10 text-primary" : "border-glass-border text-muted-foreground"}`}
              >
                {l}
              </button>
            ))}
          </div>
        </div>
      </Card>

      <div className="hidden overflow-hidden rounded-2xl border border-glass-border md:block">
        <table className="w-full text-sm">
          <thead className="bg-glass text-xs uppercase tracking-wide text-muted-foreground">
            <tr>
              <th className="p-3 text-left">Utilisateur</th>
              <th className="p-3 text-left">Faculté</th>
              <th className="p-3 text-left">Année</th>
              <th className="p-3 text-left">Statut</th>
              <th className="p-3 text-left">Accès actifs</th>
              <th className="p-3 text-left">Inscription</th>
              <th className="p-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((u) => (
              <tr key={u.id} className="border-t border-glass-border">
                <td className="p-3">
                  <div className="flex items-center gap-3">
                    <img src={u.avatarUrl} alt="" className="size-8 rounded-full" />
                    <div>
                      <p className="font-medium">{u.username}</p>
                      <p className="text-xs text-muted-foreground">{u.gmail}</p>
                    </div>
                  </div>
                </td>
                <td className="p-3 text-xs text-muted-foreground">{u.faculty}</td>
                <td className="p-3 text-xs">{u.year}</td>
                <td className="p-3"><StatusPill status={u.status} /></td>
                <td className="p-3">{productsFor(u.id)}</td>
                <td className="p-3 text-xs text-muted-foreground">{new Date(u.registeredAt).toLocaleDateString("fr-FR")}</td>
                <td className="p-3">
                  <div className="flex flex-wrap justify-end gap-2">
                    <BtnGhost onClick={() => setActivateUser(u.id)}>Activer</BtnGhost>
                    <Link
                      to="/admin/utilisateurs/$userId"
                      params={{ userId: u.id }}
                      className="inline-flex items-center gap-2 rounded-full border border-glass-border bg-glass px-3 py-1.5 text-sm text-foreground hover:border-primary/50 hover:text-primary"
                    >
                      Voir profil
                    </Link>
                    <BtnGhost
                      onClick={() =>
                        updateUser(u.id, { status: u.status === "Suspendu" ? "Actif" : "Suspendu" })
                      }
                    >
                      {u.status === "Suspendu" ? "Réactiver" : "Suspendre"}
                    </BtnGhost>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {filtered.length === 0 && (
          <div className="p-6 text-center text-sm text-muted-foreground">Aucun utilisateur.</div>
        )}
      </div>

      {/* Mobile cards */}
      <div className="grid gap-3 md:hidden">
        {filtered.map((u) => (
          <Card key={u.id}>
            <div className="flex items-center gap-3">
              <img src={u.avatarUrl} alt="" className="size-10 rounded-full" />
              <div className="min-w-0 flex-1">
                <p className="truncate font-medium">{u.username}</p>
                <p className="truncate text-xs text-muted-foreground">{u.gmail}</p>
              </div>
              <StatusPill status={u.status} />
            </div>
            <p className="mt-2 text-xs text-muted-foreground">{u.faculty} · {u.year}</p>
            <div className="mt-3 flex flex-wrap gap-2">
              <Link
                to="/admin/utilisateurs/$userId"
                params={{ userId: u.id }}
                className="inline-flex items-center gap-2 rounded-full border border-glass-border bg-glass px-3 py-1.5 text-xs text-foreground"
              >
                Voir profil
              </Link>
              <BtnPrimary className="!py-1.5 text-xs" onClick={() => setActivateUser(u.id)}>Activer</BtnPrimary>
            </div>
          </Card>
        ))}
        {filtered.length === 0 && <EmptyState title="Aucun utilisateur" />}
      </div>

      {activateUser && (
        <QuickActivateModal open onClose={() => setActivateUser(null)} userId={activateUser} />
      )}
    </div>
  );
}