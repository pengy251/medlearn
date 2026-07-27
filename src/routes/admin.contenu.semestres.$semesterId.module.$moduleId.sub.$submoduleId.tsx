import { Link, createFileRoute, useParams } from "@tanstack/react-router";

import { PageHeader, Card, MockNotice, Badge } from "@/components/admin/AdminUI";
import { AddCourseButton } from "@/components/admin/AddForms";
import { getCoursesForSubmodule, getSubmodulesForModule } from "@/lib/courses";
import { adminContent, useContentSubscribe } from "@/lib/admin-content";
import { ItemActions } from "@/components/admin/ItemActions";

export const Route = createFileRoute(
  "/admin/contenu/semestres/$semesterId/module/$moduleId/sub/$submoduleId",
)({ component: SubmoduleView });

function SubmoduleView() {
  const { semesterId, moduleId, submoduleId } = useParams({
    from: "/admin/contenu/semestres/$semesterId/module/$moduleId/sub/$submoduleId",
  });
  const sub = getSubmodulesForModule(moduleId).find((s) => s.id === submoduleId);
  const seeded = getCoursesForSubmodule(submoduleId);
  const custom = useContentSubscribe(() => adminContent.courses.list(submoduleId));

  return (
    <div className="min-w-0">
      <div className="mb-3 text-xs text-muted-foreground">
        <Link to="/admin/contenu/semestres/$semesterId" params={{ semesterId }} className="hover:text-primary">{semesterId.toUpperCase()}</Link>
        <span className="mx-1">/</span>
        <Link to="/admin/contenu/semestres/$semesterId/module/$moduleId" params={{ semesterId, moduleId }} className="hover:text-primary">{moduleId}</Link>
        <span className="mx-1">/</span>
        <span>{sub?.title ?? submoduleId}</span>
      </div>
      <PageHeader
        title={sub?.title ?? submoduleId}
        subtitle="Cours du sous-module"
        actions={<AddCourseButton semesterId={semesterId} moduleId={moduleId} submoduleId={submoduleId} />}
      />
      <MockNotice />
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {seeded.map((c) => (
          <Link
            key={c.id}
            to="/admin/contenu/semestres/$semesterId/module/$moduleId/sub/$submoduleId/cours/$courseId"
            params={{ semesterId, moduleId, submoduleId, courseId: c.id }}
          >
            <Card className="transition hover:border-primary/50">
              <p className="font-medium">{c.title}</p>
              <p className="mt-1 text-xs text-muted-foreground">
                {c.flashcardsCount ?? 0} flashcards · {c.videosCount ?? 0} vidéos · {c.qcmTotal ?? 0} QCM
              </p>
            </Card>
          </Link>
        ))}
        {custom.map((c) => (
          <Card key={c.id}>
            <div className="flex items-center justify-between">
              <p className="font-medium">{c.title}</p>
              <Badge tone={c.status === "published" ? "success" : "warn"}>{c.status === "published" ? "Publié" : "Brouillon"}</Badge>
            </div>
            <ItemActions onDelete={() => adminContent.courses.remove(c.id)} />
          </Card>
        ))}
      </div>
    </div>
  );
}