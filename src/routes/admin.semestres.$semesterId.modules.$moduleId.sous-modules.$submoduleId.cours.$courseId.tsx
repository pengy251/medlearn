import { Link, createFileRoute } from "@tanstack/react-router";
import { useState, type ReactNode } from "react";

import { PageHeader, Card, MockNotice, Badge } from "@/components/admin/AdminUI";
import {
  AddSummaryButton,
  AddFlashcardsButton,
  AddVideoButton,
  AddQcmSessionButton,
  AddQcmQuestionButton,
} from "@/components/admin/AddForms";
import { NotFoundPanel } from "@/components/admin/ContentCard";
import { useCourse, useModule, useSemester, useSubmodule } from "@/lib/admin-tree";
import { adminContent, useContentSubscribe } from "@/lib/admin-content";
import { ItemActions } from "@/components/admin/ItemActions";

export const Route = createFileRoute(
  "/admin/semestres/$semesterId/modules/$moduleId/sous-modules/$submoduleId/cours/$courseId",
)({ component: CourseView });

function CourseView() {
  const { semesterId, moduleId, submoduleId, courseId } = Route.useParams();
  const sem = useSemester(semesterId);
  const mod = useModule(semesterId, moduleId);
  const sub = useSubmodule(semesterId, moduleId, submoduleId);
  const course = useCourse(semesterId, moduleId, submoduleId, courseId);
  const cid = course?.id ?? "";
  const summaries = useContentSubscribe(() => adminContent.summaries.list(cid));
  const flashcards = useContentSubscribe(() => adminContent.flashcards.list(cid));
  const videos = useContentSubscribe(() => adminContent.videos.list(cid));
  const sessions = useContentSubscribe(() => adminContent.qcmSessions.list(cid));

  if (!sem || !mod || !sub || !course) {
    return (
      <NotFoundPanel
        message="Ce cours n'existe pas ou n'appartient pas à ce sous-module."
        backTo={
          sem && mod && sub
            ? "/admin/semestres/$semesterId/modules/$moduleId/sous-modules/$submoduleId"
            : "/admin/semestres"
        }
        backParams={
          sem && mod && sub
            ? { semesterId: sem.slug, moduleId: mod.slug, submoduleId: sub.slug }
            : undefined
        }
        backLabel={sem && mod && sub ? "Retour au sous-module" : "Retour aux semestres"}
      />
    );
  }

  return (
    <div className="min-w-0">
      <div className="mb-3 text-xs text-muted-foreground">
        <Link
          to="/admin/semestres/$semesterId/modules/$moduleId/sous-modules/$submoduleId"
          params={{ semesterId: sem.slug, moduleId: mod.slug, submoduleId: sub.slug }}
          className="hover:text-primary"
        >
          ← {sub.title}
        </Link>
      </div>
      <PageHeader
        title={course.title}
        subtitle="Contenu pédagogique du cours"
        actions={
          <div className="flex flex-wrap gap-2">
            <AddSummaryButton courseId={cid} />
            <AddFlashcardsButton courseId={cid} />
            <AddVideoButton courseId={cid} />
            <AddQcmSessionButton
              courseId={cid}
              hierarchy={{ semesterId: sem.id, moduleId: mod.id, submoduleId: sub.id }}
            />
            <AddQcmQuestionButton
              courseId={cid}
              hierarchy={{ semesterId: sem.id, moduleId: mod.id, submoduleId: sub.id }}
            />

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
            sessions.map((s) => (
              <SessionCard
                key={s.id}
                sessionId={s.id}
                label={s.label}
                previewTo={`/semestres/${semesterId}/module/${moduleId}/course/${courseId}/qcm`}
              />
            ))
          )}
        </Section>

      </div>
    </div>
  );
}

function SessionCard({
  sessionId,
  label,
  previewTo,
}: {
  sessionId: string;
  label: string;
  previewTo: string;
}) {
  const [open, setOpen] = useState(false);
  const questions = useContentSubscribe(() => adminContent.qcmQuestions.list(sessionId));
  return (
    <Card>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="flex w-full items-center justify-between gap-3 text-left"
      >
        <span className="font-medium">{label}</span>
        <span className="flex items-center gap-2">
          <Badge tone="info">{questions.length} question(s)</Badge>
          <span aria-hidden className="text-xs text-muted-foreground">{open ? "▲" : "▼"}</span>
        </span>
      </button>
      {open && (
        <ul className="mt-3 space-y-2 border-t border-glass-border pt-3">
          {questions.length === 0 ? (
            <li className="text-xs text-muted-foreground">
              Aucune question dans cette session — utilisez « + Ajouter une question QCM ».
            </li>
          ) : (
            questions.map((q) => (
              <li key={q.id} className="rounded-xl bg-glass px-3 py-2">
                <p className="text-sm">
                  <span className="text-muted-foreground">{q.originalNumber}.</span> {q.text}
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  {q.type === "single" ? "Réponse unique" : "Réponses multiples"} ·{" "}
                  {q.propositions.filter((p) => p.correct).length} correcte(s)
                </p>
                <ItemActions onDelete={() => adminContent.qcmQuestions.remove(q.id)} />
              </li>
            ))
          )}
        </ul>
      )}
      <ItemActions previewTo={previewTo} onDelete={() => adminContent.qcmSessions.remove(sessionId)} />
    </Card>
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