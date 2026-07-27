import { Link, createFileRoute } from "@tanstack/react-router";

import { PageHeader, Card, MockNotice, Badge } from "@/components/admin/AdminUI";
import { AddFormationButton } from "@/components/admin/AddForms";
import { FORMATIONS } from "@/lib/formations";
import { adminContent, useContentSubscribe } from "@/lib/admin-content";
import { ItemActions } from "@/components/admin/ItemActions";

export const Route = createFileRoute("/admin/contenu/formations")({
  component: FormationsAdmin,
});

function FormationsAdmin() {
  const custom = useContentSubscribe(() => adminContent.formations.list());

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
        {FORMATIONS.map((f) => (
          <Card key={f.id}>
            <p className="font-medium">{f.title}</p>
            <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">{f.description}</p>
            <ItemActions previewTo={`/formations/${f.id}`} />
          </Card>
        ))}
        {custom.map((f) => (
          <Link key={f.id} to="/admin/contenu/formations/$formationId" params={{ formationId: f.id }}>
            <Card className="transition hover:border-primary/50">
              <div className="flex items-center justify-between">
                <p className="font-medium">{f.title}</p>
                <Badge tone={f.status === "published" ? "success" : "warn"}>{f.status}</Badge>
              </div>
              <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">{f.description}</p>
              <p className="mt-2 text-xs text-primary">{f.chapters.length} chapitre(s) — éditer →</p>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}