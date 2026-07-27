import { Link, createFileRoute } from "@tanstack/react-router";

import { PageHeader, MockNotice } from "@/components/admin/AdminUI";
import { ContentCard } from "@/components/admin/ContentCard";
import { AddSemesterButton } from "@/components/admin/AddForms";
import { ItemMenu } from "@/components/admin/ItemMenu";
import { adminContent } from "@/lib/admin-content";
import { listModules, useSemesters } from "@/lib/admin-tree";

export const Route = createFileRoute("/admin/semestres/")({
  component: SemestersList,
});

function SemestersList() {
  const semesters = useSemesters();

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
        {semesters.map((s) => (
          <ContentCard
            key={s.id}
            to="/admin/semestres/$semesterId"
            params={{ semesterId: s.slug }}
            title={s.title}
            subtitle={s.source === "local" ? `${s.code ?? ""} · ordre ${s.order}` : undefined}
            status={s.source === "local" ? s.status : undefined}
            source={s.source}
            actions={
              <div className="mt-3 flex justify-end">
                <ItemMenu
                  target={{ type: "semester", id: s.id, title: s.title, source: s.source, path: "Semestres" }}
                  removeLocal={() => adminContent.semesters.remove(s.id)}
                >
                  {[{ label: "module(s)", count: listModules(s.id).length }]}
                </ItemMenu>
              </div>
            }
          />
        ))}
      </div>
    </div>
  );
}
