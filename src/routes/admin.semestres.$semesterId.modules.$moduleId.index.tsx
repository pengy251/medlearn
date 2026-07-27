import { Link, createFileRoute } from "@tanstack/react-router";

import { PageHeader, Card, MockNotice, Badge } from "@/components/admin/AdminUI";
import { ContentCard, NotFoundPanel } from "@/components/admin/ContentCard";
import { AddSubmoduleButton, AddExamButton } from "@/components/admin/AddForms";
import { ItemActions } from "@/components/admin/ItemActions";
import { adminContent, useContentSubscribe } from "@/lib/admin-content";
import { useModule, useSemester, useSubmodules } from "@/lib/admin-tree";

export const Route = createFileRoute("/admin/semestres/$semesterId/modules/$moduleId/")({
  component: ModuleView,
});

function ModuleView() {
  const { semesterId, moduleId } = Route.useParams();
  const sem = useSemester(semesterId);
  const mod = useModule(semesterId, moduleId);
  const submodules = useSubmodules(semesterId, moduleId);
  const exams = useContentSubscribe(() => adminContent.exams.list(mod?.id));

  if (!sem || !mod) {
    return (
      <NotFoundPanel
        message="Ce module n'existe pas ou n'appartient pas à ce semestre."
        backTo={sem ? "/admin/semestres/$semesterId" : "/admin/semestres"}
        backParams={sem ? { semesterId: sem.slug } : undefined}
        backLabel={sem ? "Retour au semestre" : "Retour aux semestres"}
      />
    );
  }

  return (
    <div className="min-w-0">
      <div className="mb-3 text-xs text-muted-foreground">
        <Link to="/admin/semestres" className="hover:text-primary">Semestres</Link>
        <span className="mx-1">/</span>
        <Link to="/admin/semestres/$semesterId" params={{ semesterId: sem.slug }} className="hover:text-primary">
          {sem.title}
        </Link>
        <span className="mx-1">/</span>
        <span>{mod.title}</span>
      </div>
      <PageHeader
        title={mod.title}
        subtitle="Sous-modules et examens complets"
        actions={
          <>
            <AddSubmoduleButton semesterId={sem.id} moduleId={mod.id} />
            <AddExamButton moduleId={mod.id} />
          </>
        }
      />
      <MockNotice />

      <h2 className="mb-2 text-sm font-medium uppercase tracking-[0.14em] text-muted-foreground">Sous-modules</h2>
      <div className="mb-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {submodules.map((s) => (
          <ContentCard
            key={s.id}
            to="/admin/semestres/$semesterId/modules/$moduleId/sous-modules/$submoduleId"
            params={{ semesterId: sem.slug, moduleId: mod.slug, submoduleId: s.slug }}
            title={s.title}
            subtitle={s.description}
            status={s.source === "local" ? s.status : undefined}
            source={s.source}
            actions={
              s.source === "local" ? (
                <ItemActions onDelete={() => adminContent.submodules.remove(s.id)} />
              ) : undefined
            }
          />
        ))}
        {submodules.length === 0 && (
          <p className="text-sm text-muted-foreground">Aucun sous-module. Ajoutez-en un pour commencer.</p>
        )}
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
