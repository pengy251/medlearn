import { Link, createFileRoute, useParams } from "@tanstack/react-router";
import type { ReactNode } from "react";

import { PageHeader, Card, MockNotice, Badge } from "@/components/admin/AdminUI";
import {
  AddSummaryButton,
  AddFlashcardsButton,
  AddVideoButton,
  AddQcmSessionButton,
  AddQcmQuestionButton,
} from "@/components/admin/AddForms";
import { getCourseById } from "@/lib/courses";
import { adminContent, useContentSubscribe } from "@/lib/admin-content";
import { ItemActions } from "@/components/admin/ItemActions";

export const Route = createFileRoute(
  "/admin/semestres/$semesterId/modules/$moduleId/sous-modules/$submoduleId/cours/$courseId",
)({ component: CourseView });

function CourseView() {
  const { semesterId, moduleId, submoduleId, courseId } = useParams({
    from: "/admin/semestres/$semesterId/modules/$moduleId/sous-modules/$submoduleId/cours/$courseId",
  });
  const course = getCourseById(courseId);
  const summaries = useContentSubscribe(() => adminContent.summaries.list(courseId));
  const flashcards = useContentSubscribe(() => adminContent.flashcards.list(courseId));
  const videos = useContentSubscribe(() => adminContent.videos.list(courseId));
  const sessions = useContentSubscribe(() => adminContent.qcmSessions.list(courseId));

  return (
    <div className="min-w-0">
      <div className="mb-3 text-xs text-muted-foreground">
        <Link
          to="/admin/semestres/$semesterId/modules/$moduleId/sous-modules/$submoduleId"
          params={{ semesterId, moduleId, submoduleId }}
          className="hover:text-primary"
        >
          ← Sous-module
        </Link>
      </div>
      <PageHeader
        title={course?.title ?? courseId}
        subtitle="Contenu pédagogique du cours"
        actions={
          <div className="flex flex-wrap gap-2">
            <AddSummaryButton courseId={courseId} />
            <AddFlashcardsButton courseId={courseId} />
            <AddVideoButton courseId={courseId} />
            <AddQcmSessionButton courseId={courseId} />
            <AddQcmQuestionButton courseId={courseId} />
          </div>
        }
      />
      <MockNotice />

      <div className="grid gap-4 lg:grid-cols-2">
        <Section title="Résumé">
          {summaries.length === 0 ? (
            <Empty />
          ) : (
            summaries.map((s) => (
              <Card key={s.id}>
                <div className="flex items-center justify-between">
                  <p className="font-medium">{s.title}</p>
                  <Badge tone={s.status === "published" ? "success" : "warn"}>{s.status}</Badge>
                </div>
                <p className="mt-1 text-xs text-muted-foreground">
                  {s.pdfName} · {s.printAllowed ? "Impression autorisée" : "Impression désactivée"}
                </p>
                <ItemActions
                  previewTo={`/semestres/${semesterId}/module/${moduleId}/course/${courseId}/resume`}
                  onDelete={() => adminContent.summaries.remove(s.id)}
                />
              </Card>
            ))
          )}
        </Section>

        <Section title="Flashcards">
          {flashcards.length === 0 ? (
            <Empty />
          ) : (
            <Card>
              <p className="text-sm">{flashcards.length} carte(s)</p>
              <ul className="mt-2 space-y-1 text-xs text-muted-foreground">
                {flashcards.slice(0, 5).map((f) => (
                  <li key={f.id} className="truncate">Q{f.order}. {f.question}</li>
                ))}
              </ul>
              <ItemActions previewTo={`/semestres/${semesterId}/module/${moduleId}/course/${courseId}/flashcards`} />
            </Card>
          )}
        </Section>

        <Section title="Vidéos">
          {videos.length === 0 ? (
            <Empty />
          ) : (
            videos.map((v) => (
              <Card key={v.id}>
                <div className="flex items-center justify-between">
                  <p className="font-medium">{v.title}</p>
                  <span className="text-xs text-muted-foreground">{v.duration}</span>
                </div>
                {v.chapter && <p className="mt-1 text-xs text-muted-foreground">Chapitre : {v.chapter}</p>}
                <ItemActions
                  previewTo={`/semestres/${semesterId}/module/${moduleId}/course/${courseId}/videos`}
                  onDelete={() => adminContent.videos.remove(v.id)}
                />
              </Card>
            ))
          )}
        </Section>

        <Section title="Sessions QCM">
          {sessions.length === 0 ? (
            <Empty />
          ) : (
            sessions.map((s) => {
              const qCount = adminContent.qcmQuestions.list(s.id).length;
              return (
                <Card key={s.id}>
                  <div className="flex items-center justify-between">
                    <p className="font-medium">{s.label}</p>
                    <Badge tone="info">{qCount} question(s)</Badge>
                  </div>
                  <ItemActions
                    previewTo={`/semestres/${semesterId}/module/${moduleId}/course/${courseId}/qcm`}
                    onDelete={() => adminContent.qcmSessions.remove(s.id)}
                  />
                </Card>
              );
            })
          )}
        </Section>
      </div>
    </div>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section>
      <h2 className="mb-2 text-sm font-medium uppercase tracking-[0.14em] text-muted-foreground">{title}</h2>
      <div className="space-y-2">{children}</div>
    </section>
  );
}
function Empty() {
  return <Card><p className="text-sm text-muted-foreground">Aucun contenu ajouté pour l'instant.</p></Card>;
}