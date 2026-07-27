import { Link, createFileRoute, useNavigate } from "@tanstack/react-router";

import { PageHeader, MockNotice } from "@/components/admin/AdminUI";
import { ContentCard, NotFoundPanel } from "@/components/admin/ContentCard";
import { AddSubmoduleButton, AddExamButton } from "@/components/admin/AddForms";
import { ItemMenu } from "@/components/admin/ItemMenu";
import { adminContent } from "@/lib/admin-content";
import { ExamCard } from "@/components/admin/ExamCard";
import { useExams, deleteExam, deleteExamOnlyQuestionsOf } from "@/lib/admin-exams";
import { listCourses, useModule, useSemester, useSubmodules } from "@/lib/admin-tree";

export const Route = createFileRoute("/admin/semestres/$semesterId/modules/$moduleId/")({
  component: ModuleView,
});

function ModuleView() {
  const { semesterId, moduleId } = Route.useParams();
  const sem = useSemester(semesterId);
  const mod = useModule(semesterId, moduleId);
  const submodules = useSubmodules(semesterId, moduleId);
  const exams = useExams(semesterId, moduleId);
  const navigate = useNavigate();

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
            <AddExamButton
              semesterId={sem.id}
              moduleId={mod.id}
              onCreated={(examSlug) =>
                navigate({
                  to: "/admin/semestres/$semesterId/modules/$moduleId/examens/$examId",
                  params: { semesterId: sem.slug, moduleId: mod.slug, examId: examSlug },
                })
              }
            />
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
              <div className="mt-3 flex justify-end">
                <ItemMenu
                  target={{ type: "submodule", id: s.id, title: s.title, source: s.source, path: `${sem.title} / ${mod.title}` }}
                  removeLocal={() => adminContent.submodules.remove(s.id)}
                >
                  {[{ label: "cours", count: listCourses(sem.id, mod.id, s.id).length }]}
                </ItemMenu>
              </div>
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
          <ExamCard
            key={e.id}
            exam={e}
            semesterSlug={sem.slug}
            moduleSlug={mod.slug}
            semesterId={sem.id}
            moduleId={mod.id}
            path={`${sem.title} / ${mod.title}`}
            onDelete={() => {
              deleteExam(e.id);
              deleteExamOnlyQuestionsOf(e.id);
            }}
          />
        ))}
        {exams.length === 0 && (
          <p className="text-sm text-muted-foreground">Aucun examen complet pour ce module.</p>
        )}
      </div>
    </div>
  );
}
