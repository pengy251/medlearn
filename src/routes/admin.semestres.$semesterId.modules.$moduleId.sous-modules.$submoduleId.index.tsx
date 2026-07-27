import { Link, createFileRoute } from "@tanstack/react-router";

import { PageHeader, MockNotice } from "@/components/admin/AdminUI";
import { ContentCard, NotFoundPanel } from "@/components/admin/ContentCard";
import { AddCourseButton } from "@/components/admin/AddForms";
import { ItemMenu } from "@/components/admin/ItemMenu";
import { adminContent } from "@/lib/admin-content";
import { useCourses, useModule, useSemester, useSubmodule } from "@/lib/admin-tree";

export const Route = createFileRoute(
  "/admin/semestres/$semesterId/modules/$moduleId/sous-modules/$submoduleId/",
)({ component: SubmoduleView });

function SubmoduleView() {
  const { semesterId, moduleId, submoduleId } = Route.useParams();
  const sem = useSemester(semesterId);
  const mod = useModule(semesterId, moduleId);
  const sub = useSubmodule(semesterId, moduleId, submoduleId);
  const courses = useCourses(semesterId, moduleId, submoduleId);

  if (!sem || !mod || !sub) {
    return (
      <NotFoundPanel
        message="Ce sous-module n'existe pas ou n'appartient pas à ce module."
        backTo={sem && mod ? "/admin/semestres/$semesterId/modules/$moduleId" : "/admin/semestres"}
        backParams={sem && mod ? { semesterId: sem.slug, moduleId: mod.slug } : undefined}
        backLabel={sem && mod ? "Retour au module" : "Retour aux semestres"}
      />
    );
  }

  return (
    <div className="min-w-0">
      <div className="mb-3 text-xs text-muted-foreground">
        <Link to="/admin/semestres/$semesterId" params={{ semesterId: sem.slug }} className="hover:text-primary">{sem.title}</Link>
        <span className="mx-1">/</span>
        <Link
          to="/admin/semestres/$semesterId/modules/$moduleId"
          params={{ semesterId: sem.slug, moduleId: mod.slug }}
          className="hover:text-primary"
        >
          {mod.title}
        </Link>
        <span className="mx-1">/</span>
        <span>{sub.title}</span>
      </div>
      <PageHeader
        title={sub.title}
        subtitle="Cours du sous-module"
        actions={<AddCourseButton semesterId={sem.id} moduleId={mod.id} submoduleId={sub.id} />}
      />
      <MockNotice />
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {courses.map((c) => (
          <ContentCard
            key={c.id}
            to="/admin/semestres/$semesterId/modules/$moduleId/sous-modules/$submoduleId/cours/$courseId"
            params={{ semesterId: sem.slug, moduleId: mod.slug, submoduleId: sub.slug, courseId: c.slug }}
            title={c.title}
            status={c.source === "local" ? c.status : undefined}
            source={c.source}
            actions={
              <div className="mt-3 flex justify-end">
                <ItemMenu
                  target={{ type: "course", id: c.id, title: c.title, source: c.source, path: `${mod.title} / ${sub.title}` }}
                  removeLocal={() => adminContent.courses.remove(c.id)}
                  previewTo={`/semestres/${sem.slug}/module/${mod.slug}/course/${c.slug}/resume`}
                />
              </div>
            }
          />
        ))}
        {courses.length === 0 && (
          <p className="text-sm text-muted-foreground">Aucun cours. Ajoutez-en un pour commencer.</p>
        )}
      </div>
    </div>
  );
}
