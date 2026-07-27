import { Link, createFileRoute } from "@tanstack/react-router";

import { PageHeader, Card, MockNotice, Badge } from "@/components/admin/AdminUI";
import { AddFormationButton } from "@/components/admin/AddForms";
import { FORMATIONS } from "@/lib/formations";
import { adminContent, useContentSubscribe } from "@/lib/admin-content";
import { ItemMenu } from "@/components/admin/ItemMenu";
import { filterVisible } from "@/lib/admin-lifecycle";

export const Route = createFileRoute("/admin/formations/")({
  component: FormationsAdmin,
});

function FormationsAdmin() {
  const custom = useContentSubscribe(() => filterVisible("formation", adminContent.formations.list()));

  return (
    <div className="min-w-0">
      <div className="mb-3 text-xs text-muted-foreground">
        <Link to="/admin/contenu" className="hover:text-primary">Contenu</Link>
        <span className="mx-1">/</span>
        <span>Formations</span>
      </div>
      <PageHeader
        title="Formations"
        subtitle="Chaque formation contient des chapitres avec vidéos et PDFs."
        actions={<AddFormationButton />}
      />
      <MockNotice />
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {filterVisible("formation", FORMATIONS).map((f) => (
          <Card key={f.id}>
            <p className="font-medium">{f.title}</p>
            <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">{f.description}</p>
            <div className="mt-3 flex justify-end">
              <ItemMenu
                target={{ type: "formation", id: f.id, title: f.title, source: "mock", path: "Formations" }}
                previewTo={`/formations/${f.id}`}
              />
            </div>
          </Card>
        ))}
        {custom.map((f) => (
          <Card key={f.id} className="transition hover:border-primary/50">
            <Link to="/admin/formations/$formationId" params={{ formationId: f.id }} className="block">
              <div className="flex items-center justify-between">
                <p className="font-medium">{f.title}</p>
                <Badge tone={f.status === "published" ? "success" : "warn"}>{f.status}</Badge>
              </div>
              <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">{f.description}</p>
              <p className="mt-2 text-xs text-primary">{f.chapters.length} chapitre(s) — éditer →</p>
            </Link>
            <div className="mt-3 flex justify-end">
              <ItemMenu
                target={{ type: "formation", id: f.id, title: f.title, source: "local", path: "Formations" }}
                removeLocal={() => adminContent.formations.remove(f.id)}
              >
                {[{ label: "chapitre(s)", count: f.chapters.length }]}
              </ItemMenu>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}