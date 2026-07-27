import { Link, createFileRoute } from "@tanstack/react-router";

import { PageHeader, MockNotice } from "@/components/admin/AdminUI";
import { ContentCard, NotFoundPanel } from "@/components/admin/ContentCard";
import { AddModuleButton } from "@/components/admin/AddForms";
import { ItemMenu } from "@/components/admin/ItemMenu";
import { adminContent } from "@/lib/admin-content";
import { listSubmodules, useModules, useSemester } from "@/lib/admin-tree";

export const Route = createFileRoute("/admin/semestres/$semesterId/")({
  component: SemesterView,
});

function SemesterView() {
  const { semesterId } = Route.useParams();
  const sem = useSemester(semesterId);
  const modules = useModules(semesterId);

  if (!sem) {
    return (
      <NotFoundPanel
        message="Ce semestre n'existe pas ou a été supprimé."
        backTo="/admin/semestres"
        backLabel="Retour aux semestres"
      />
    );
  }

  return (
    <div className="min-w-0">
      <div className="mb-3 text-xs text-muted-foreground">
        <Link to="/admin/contenu" className="hover:text-primary">Contenu</Link>
        <span className="mx-1">/</span>
        <Link to="/admin/semestres" className="hover:text-primary">Semestres</Link>
        <span className="mx-1">/</span>
        <span>{sem.title}</span>
      </div>
      <PageHeader
        title={sem.title}
        subtitle="Modules du semestre"
        actions={<AddModuleButton semesterId={sem.id} />}
      />
      <MockNotice />
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {modules.map((m) => (
          <ContentCard
            key={m.id}
            to="/admin/semestres/$semesterId/modules/$moduleId"
            params={{ semesterId: sem.slug, moduleId: m.slug }}
            title={m.title}
            subtitle={m.source === "mock" ? `${m.coursesCount ?? 0} cours` : `ordre ${m.order}`}
            status={m.source === "local" ? m.status : undefined}
            source={m.source}
            actions={
              <div className="mt-3 flex justify-end">
                <ItemMenu
                  target={{ type: "module", id: m.id, title: m.title, source: m.source, path: sem.title }}
                  removeLocal={() => adminContent.modules.remove(m.id)}
                  previewTo={`/semestres/${sem.slug}/module/${m.slug}`}
                >
                  {[{ label: "sous-module(s)", count: listSubmodules(sem.id, m.id).length }]}
                </ItemMenu>
              </div>
            }
          />
        ))}
        {modules.length === 0 && (
          <p className="text-sm text-muted-foreground">Aucun module. Ajoutez-en un pour commencer.</p>
        )}
      </div>
    </div>
  );
}
