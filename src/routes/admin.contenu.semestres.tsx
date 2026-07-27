import { Link, createFileRoute } from "@tanstack/react-router";
import { Layers } from "lucide-react";

import { PageHeader, Card, MockNotice, Badge } from "@/components/admin/AdminUI";
import { AddSemesterButton } from "@/components/admin/AddForms";
import { SEMESTERS } from "@/lib/semesters";
import { adminContent, useContentSubscribe } from "@/lib/admin-content";

export const Route = createFileRoute("/admin/contenu/semestres")({
  component: SemestersList,
});

function SemestersList() {
  const custom = useContentSubscribe(() => adminContent.semesters.list());

  return (
    <div className="min-w-0">
      <div className="mb-3 text-xs text-muted-foreground">
        <Link to="/admin/contenu" className="hover:text-primary">Contenu</Link>
        <span className="mx-1">/</span>
        <span>Semestres</span>
      </div>
      <PageHeader
        title="Semestres"
        subtitle="Ouvrez un semestre pour gérer ses modules."
        actions={<AddSemesterButton />}
      />
      <MockNotice />
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {SEMESTERS.map((s) => (
          <Link key={s.id} to="/admin/contenu/semestres/$semesterId" params={{ semesterId: s.id }}>
            <Card className="transition hover:border-primary/50">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Layers className="size-5 text-primary" />
                  <p className="font-medium">{s.name}</p>
                </div>
                <Badge tone="info">Placeholder</Badge>
              </div>
            </Card>
          </Link>
        ))}
        {custom.map((s) => (
          <Card key={s.id}>
            <div className="flex items-center justify-between">
              <p className="font-medium">{s.name}</p>
              <Badge tone={s.status === "published" ? "success" : "warn"}>
                {s.status === "published" ? "Publié" : "Brouillon"}
              </Badge>
            </div>
            <p className="mt-1 text-xs text-muted-foreground">{s.code} · ordre {s.order}</p>
          </Card>
        ))}
      </div>
    </div>
  );
}