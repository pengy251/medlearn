import { Link, createFileRoute, useParams } from "@tanstack/react-router";

import { PageHeader, Card, MockNotice, Badge } from "@/components/admin/AdminUI";
import { AddSubmoduleButton, AddExamButton } from "@/components/admin/AddForms";
import { getSubmodulesForModule } from "@/lib/courses";
import { getModulesForSemester } from "@/lib/modules";
import { adminContent, useContentSubscribe } from "@/lib/admin-content";
import { ItemActions } from "@/components/admin/ItemActions";

export const Route = createFileRoute("/admin/contenu/semestres/$semesterId/module/$moduleId")({
  component: ModuleView,
});

function ModuleView() {
  const { semesterId, moduleId } = useParams({
    from: "/admin/contenu/semestres/$semesterId/module/$moduleId",
  });
  const mod = getModulesForSemester(semesterId).find((m) => m.id === moduleId);
  const seeded = getSubmodulesForModule(moduleId);
  const custom = useContentSubscribe(() => adminContent.submodules.list(moduleId));
  const exams = useContentSubscribe(() => adminContent.exams.list(moduleId));

  return (
    <div className="min-w-0">
      <div className="mb-3 text-xs text-muted-foreground">
        <Link to="/admin/contenu/semestres" className="hover:text-primary">Semestres</Link>
        <span className="mx-1">/</span>
        <Link to="/admin/contenu/semestres/$semesterId" params={{ semesterId }} className="hover:text-primary">{semesterId.toUpperCase()}</Link>
        <span className="mx-1">/</span>
        <span>{mod?.title ?? moduleId}</span>
      </div>
      <PageHeader
        title={mod?.title ?? moduleId}
        subtitle="Sous-modules et examens complets"
        actions={
          <>
            <AddSubmoduleButton semesterId={semesterId} moduleId={moduleId} />
            <AddExamButton moduleId={moduleId} />
          </>
        }
      />
      <MockNotice />

      <h2 className="mb-2 text-sm font-medium uppercase tracking-[0.14em] text-muted-foreground">Sous-modules</h2>
      <div className="mb-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {seeded.map((s) => (
          <Link
            key={s.id}
            to="/admin/contenu/semestres/$semesterId/module/$moduleId/sub/$submoduleId"
            params={{ semesterId, moduleId, submoduleId: s.id }}
          >
            <Card className="transition hover:border-primary/50">
              <p className="font-medium">{s.title}</p>
              {s.description && <p className="mt-1 text-xs text-muted-foreground">{s.description}</p>}
            </Card>
          </Link>
        ))}
        {custom.map((s) => (
          <Card key={s.id}>
            <p className="font-medium">{s.title}</p>
            {s.description && <p className="mt-1 text-xs text-muted-foreground">{s.description}</p>}
            <ItemActions onDelete={() => adminContent.submodules.remove(s.id)} />
          </Card>
        ))}
      </div>

      <h2 className="mb-2 text-sm font-medium uppercase tracking-[0.14em] text-muted-foreground">Examens complets</h2>
      <div className="grid gap-3 sm:grid-cols-2">
        {exams.map((e) => (
          <Card key={e.id}>
            <div className="flex items-center justify-between">
              <p className="font-medium">{e.title}</p>
              <Badge tone={e.status === "published" ? "success" : "warn"}>{e.status === "published" ? "Publié" : "Brouillon"}</Badge>
            </div>
            <p className="mt-1 text-xs text-muted-foreground">{e.sessionType} {e.year} · {e.questionCount} questions · {e.timerMinutes} min</p>
            <ItemActions onDelete={() => adminContent.exams.remove(e.id)} />
          </Card>
        ))}
        {exams.length === 0 && (
          <p className="text-sm text-muted-foreground">Aucun examen complet pour ce module.</p>
        )}
      </div>
    </div>
  );
}