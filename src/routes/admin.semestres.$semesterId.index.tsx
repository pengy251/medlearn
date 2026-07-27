import { Link, createFileRoute } from "@tanstack/react-router";

import { PageHeader, Card, MockNotice, Badge } from "@/components/admin/AdminUI";
import { AddModuleButton } from "@/components/admin/AddForms";
import { SEMESTERS } from "@/lib/semesters";
import { getModulesForSemester } from "@/lib/modules";
import { adminContent, useContentSubscribe } from "@/lib/admin-content";
import { ItemActions } from "@/components/admin/ItemActions";

export const Route = createFileRoute("/admin/semestres/$semesterId/")({
  component: SemesterView,
});

function SemesterView() {
  const { semesterId } = Route.useParams();
  const sem = SEMESTERS.find((s) => s.id === semesterId);
  const seeded = getModulesForSemester(semesterId);
  const custom = useContentSubscribe(() => adminContent.modules.list(semesterId));

  return (
    <div className="min-w-0">
      <div className="mb-3 text-xs text-muted-foreground">
        <Link to="/admin/contenu" className="hover:text-primary">Contenu</Link>
        <span className="mx-1">/</span>
        <Link to="/admin/semestres" className="hover:text-primary">Semestres</Link>
        <span className="mx-1">/</span>
        <span>{sem?.name ?? semesterId}</span>
      </div>
      <PageHeader
        title={sem?.name ?? semesterId}
        subtitle="Modules du semestre"
        actions={<AddModuleButton semesterId={semesterId} />}
      />
      <MockNotice />
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {seeded.map((m) => (
          <Card key={m.id} className="transition hover:border-primary/50">
            <Link
              to="/admin/semestres/$semesterId/modules/$moduleId"
              params={{ semesterId, moduleId: m.id }}
              className="block"
            >
              <p className="font-medium">{m.title}</p>
              <p className="mt-1 text-xs text-muted-foreground">{m.coursesCount} cours</p>
            </Link>
            <ItemActions previewTo={`/semestres/${semesterId}/module/${m.id}`} />
          </Card>
        ))}

        {custom.map((m) => (
          <Card key={m.id}>
            <div className="flex items-center justify-between">
              <p className="font-medium">{m.title}</p>
              <Badge tone={m.status === "published" ? "success" : "warn"}>
                {m.status === "published" ? "Publié" : "Brouillon"}
              </Badge>
            </div>
            <ItemActions onDelete={() => adminContent.modules.remove(m.id)} />
          </Card>
        ))}
      </div>
    </div>
  );
}