import { Link, createFileRoute } from "@tanstack/react-router";
import { useEffect, useState, type ReactNode } from "react";

import { PageHeader, Card, Badge, Field, inputCls } from "@/components/admin/AdminUI";
import { Modal, BtnGhost, BtnPrimary } from "@/components/admin/Modal";
import {
  AddSummaryButton,
  AddFlashcardsButton,
  AddVideoButton,
  AddQcmSessionButton,
  AddQcmQuestionButton,
} from "@/components/admin/AddForms";
import { NotFoundPanel } from "@/components/admin/ContentCard";
import { useCourse, useModule, useSemester, useSubmodule } from "@/lib/admin-tree";
import { ItemMenu } from "@/components/admin/ItemMenu";
import {
  duplicateFlashcard,
  duplicateQcmSession,
  duplicateSummary,
  duplicateVideo,
  formatSeconds,
  parseDuration,
  removeLocal,
  updateFlashcard,
  updateQcmSession,
  updateQcmQuestion,
  updateSummary,
  updateVideo,
  useCourseCounts,
  useFlashcards,
  useQcmQuestions,
  useQcmSessions,
  useSummaries,
  useVideos,
  type RepoFlashcard,
  type RepoQcmQuestion,
  type RepoQcmSession,
  type RepoSummary,
  type RepoVideo,
} from "@/lib/course-repository";

export const Route = createFileRoute(
  "/admin/semestres/$semesterId/modules/$moduleId/sous-modules/$submoduleId/cours/$courseId",
)({ component: CourseView });

/** Small admin-only origin badge: seeded demo vs locally created content. */
function SourceBadge({ source }: { source: "demo" | "local" }) {
  return <Badge tone={source === "demo" ? "info" : "success"}>{source === "demo" ? "Démo" : "Local"}</Badge>;
}

function StatusBadge({ status }: { status: string }) {
  return (
    <Badge tone={status === "published" ? "success" : "warn"}>
      {status === "published" ? "Publié" : status === "hidden" ? "Masqué" : "Brouillon"}
    </Badge>
  );
}

const statusOptions = (
  <>
    <option value="published">Publié</option>
    <option value="draft">Brouillon</option>
    <option value="hidden">Masqué</option>
  </>
);

function CourseView() {
  const { semesterId, moduleId, submoduleId, courseId } = Route.useParams();
  const sem = useSemester(semesterId);
  const mod = useModule(semesterId, moduleId);
  const sub = useSubmodule(semesterId, moduleId, submoduleId);
  const course = useCourse(semesterId, moduleId, submoduleId, courseId);
  const cid = course?.id ?? "";

  // Everything below comes from the SHARED repository (demo + local + overrides).
  const summaries = useSummaries(cid);
  const flashcards = useFlashcards(cid);
  const videos = useVideos(cid);
  const sessions = useQcmSessions(cid);
  const counts = useCourseCounts(cid);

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

  const previewBase = `/semestres/${semesterId}/module/${moduleId}/course/${courseId}`;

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
        subtitle={`${counts.summaries} résumé(s) · ${counts.flashcards} flashcard(s) · ${counts.videos} vidéo(s) · ${counts.qcmSessions} session(s) QCM · ${counts.qcmQuestions} question(s)`}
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

      <div className="grid gap-4 lg:grid-cols-2">
        <Section title={`Résumé / PDF (${counts.summaries})`}>
          {summaries.length === 0 ? (
            <Empty />
          ) : (
            summaries.map((s) => (
              <SummaryRow key={s.id} item={s} coursePath={course.title} previewTo={`${previewBase}/resume`} />
            ))
          )}
        </Section>

        <Section title={`Flashcards (${counts.flashcards})`}>
          {flashcards.length === 0 ? (
            <Empty />
          ) : (
            flashcards.map((f) => (
              <FlashcardRow key={f.id} item={f} coursePath={course.title} previewTo={`${previewBase}/flashcards`} />
            ))
          )}
        </Section>

        <Section title={`Vidéos (${counts.videos})`}>
          {videos.length === 0 ? (
            <Empty />
          ) : (
            videos.map((v) => (
              <VideoRow key={v.id} item={v} coursePath={course.title} previewTo={`${previewBase}/videos`} />
            ))
          )}
        </Section>

        <Section title={`Sessions QCM (${counts.qcmSessions}) — ${counts.qcmQuestions} question(s)`}>
          {sessions.length === 0 ? (
            <Empty />
          ) : (
            sessions.map((s) => (
              <SessionCard key={s.id} item={s} coursePath={course.title} previewTo={`${previewBase}/qcm`} />
            ))
          )}
        </Section>
      </div>
    </div>
  );
}

/* -------------------------------- Résumé --------------------------------- */

function SummaryRow({ item, coursePath, previewTo }: { item: RepoSummary; coursePath: string; previewTo: string }) {
  const [editing, setEditing] = useState(false);
  const [title, setTitle] = useState(item.title);
  const [fileName, setFileName] = useState(item.fileName);
  const [printAllowed, setPrint] = useState(item.printAllowed);
  const [status, setStatus] = useState(item.status);
  useEffect(() => {
    if (!editing) return;
    setTitle(item.title);
    setFileName(item.fileName);
    setPrint(item.printAllowed);
    setStatus(item.status);
  }, [editing, item]);

  return (
    <Card>
      <div className="flex items-start justify-between gap-3">
        <p className="min-w-0 font-medium">{item.title}</p>
        <div className="flex shrink-0 items-center gap-1.5">
          <SourceBadge source={item.source} />
          <StatusBadge status={item.status} />
        </div>
      </div>
      <p className="mt-1 text-xs text-muted-foreground">
        {item.fileName} · {item.printAllowed ? "Impression autorisée" : "Impression désactivée"}
      </p>
      <div className="mt-3 flex justify-end">
        <ItemMenu
          target={{ type: "summary", id: item.id, title: item.title, source: item.source === "demo" ? "mock" : "local", path: coursePath }}
          previewTo={previewTo}
          onEdit={() => setEditing(true)}
          onDuplicate={() => duplicateSummary(item)}
          removeLocal={() => removeLocal.summary(item.id)}
        />
      </div>

      <Modal
        open={editing}
        onClose={() => setEditing(false)}
        title="Modifier le résumé"
        footer={
          <>
            <BtnGhost onClick={() => setEditing(false)}>Annuler</BtnGhost>
            <BtnPrimary
              onClick={() => {
                updateSummary(item, { title, fileName, printAllowed, status });
                setEditing(false);
              }}
            >
              Enregistrer
            </BtnPrimary>
          </>
        }
      >
        <div className="space-y-3">
          <Field label="Titre">
            <input className={inputCls} value={title} onChange={(e) => setTitle(e.target.value)} />
          </Field>
          <Field label="Fichier PDF">
            <input className={inputCls} value={fileName} onChange={(e) => setFileName(e.target.value)} />
          </Field>
          <Field label="Statut">
            <select className={inputCls} value={status} onChange={(e) => setStatus(e.target.value as RepoSummary["status"])}>
              {statusOptions}
            </select>
          </Field>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={printAllowed} onChange={(e) => setPrint(e.target.checked)} />
            Impression autorisée
          </label>
        </div>
      </Modal>
    </Card>
  );
}

/* ------------------------------ Flashcards -------------------------------- */

function FlashcardRow({ item, coursePath, previewTo }: { item: RepoFlashcard; coursePath: string; previewTo: string }) {
  const [editing, setEditing] = useState(false);
  const [question, setQuestion] = useState(item.question);
  const [answer, setAnswer] = useState(item.answer);
  const [order, setOrder] = useState(String(item.order));
  useEffect(() => {
    if (!editing) return;
    setQuestion(item.question);
    setAnswer(item.answer);
    setOrder(String(item.order));
  }, [editing, item]);

  return (
    <Card>
      <div className="flex items-start justify-between gap-3">
        <p className="min-w-0 text-sm font-medium">
          <span className="text-muted-foreground">#{item.order}</span> {item.question}
        </p>
        <div className="flex shrink-0 items-center gap-1.5">
          <SourceBadge source={item.source} />
          <StatusBadge status={item.status} />
        </div>
      </div>
      <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">{item.answer}</p>
      <div className="mt-3 flex justify-end">
        <ItemMenu
          target={{ type: "flashcard", id: item.id, title: item.question.slice(0, 60), source: item.source === "demo" ? "mock" : "local", path: coursePath }}
          previewTo={previewTo}
          onEdit={() => setEditing(true)}
          onDuplicate={() => duplicateFlashcard(item)}
          removeLocal={() => removeLocal.flashcard(item.id)}
        />
      </div>

      <Modal
        open={editing}
        onClose={() => setEditing(false)}
        title="Modifier la flashcard"
        footer={
          <>
            <BtnGhost onClick={() => setEditing(false)}>Annuler</BtnGhost>
            <BtnPrimary
              onClick={() => {
                updateFlashcard(item, { question, answer, order: Number(order) || item.order });
                setEditing(false);
              }}
            >
              Enregistrer
            </BtnPrimary>
          </>
        }
      >
        <div className="space-y-3">
          <Field label="Question">
            <textarea className={inputCls} rows={3} value={question} onChange={(e) => setQuestion(e.target.value)} />
          </Field>
          <Field label="Réponse">
            <textarea className={inputCls} rows={4} value={answer} onChange={(e) => setAnswer(e.target.value)} />
          </Field>
          <Field label="Ordre">
            <input className={inputCls} value={order} onChange={(e) => setOrder(e.target.value)} />
          </Field>
        </div>
      </Modal>
    </Card>
  );
}

/* -------------------------------- Vidéos ---------------------------------- */

function VideoRow({ item, coursePath, previewTo }: { item: RepoVideo; coursePath: string; previewTo: string }) {
  const [editing, setEditing] = useState(false);
  const [title, setTitle] = useState(item.title);
  const [chapter, setChapter] = useState(item.chapter ?? "");
  const [duration, setDuration] = useState(formatSeconds(item.durationSeconds));
  const [status, setStatus] = useState(item.status);
  useEffect(() => {
    if (!editing) return;
    setTitle(item.title);
    setChapter(item.chapter ?? "");
    setDuration(formatSeconds(item.durationSeconds));
    setStatus(item.status);
  }, [editing, item]);

  return (
    <Card>
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <div className="grid size-12 shrink-0 place-items-center overflow-hidden rounded-lg bg-glass text-[10px] text-muted-foreground">
            {item.thumbnail ? (
              <img src={item.thumbnail} alt="" className="size-full object-cover" />
            ) : (
              "Vidéo"
            )}
          </div>
          <div className="min-w-0">
            <p className="truncate font-medium">
              <span className="text-muted-foreground">#{item.order}</span> {item.title}
            </p>
            <p className="mt-0.5 text-xs text-muted-foreground">
              {formatSeconds(item.durationSeconds)}
              {item.chapter ? ` · ${item.chapter}` : ""}
            </p>
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-1.5">
          <SourceBadge source={item.source} />
          <StatusBadge status={item.status} />
        </div>
      </div>
      <div className="mt-3 flex justify-end">
        <ItemMenu
          target={{ type: "video", id: item.id, title: item.title, source: item.source === "demo" ? "mock" : "local", path: coursePath }}
          previewTo={previewTo}
          onEdit={() => setEditing(true)}
          onDuplicate={() => duplicateVideo(item)}
          removeLocal={() => removeLocal.video(item.id)}
        />
      </div>

      <Modal
        open={editing}
        onClose={() => setEditing(false)}
        title="Modifier la vidéo"
        footer={
          <>
            <BtnGhost onClick={() => setEditing(false)}>Annuler</BtnGhost>
            <BtnPrimary
              onClick={() => {
                updateVideo(item, {
                  title,
                  chapter: chapter || null,
                  durationSeconds: parseDuration(duration),
                  status,
                });
                setEditing(false);
              }}
            >
              Enregistrer
            </BtnPrimary>
          </>
        }
      >
        <div className="space-y-3">
          <Field label="Titre">
            <input className={inputCls} value={title} onChange={(e) => setTitle(e.target.value)} />
          </Field>
          <Field label="Chapitre">
            <input className={inputCls} value={chapter} onChange={(e) => setChapter(e.target.value)} />
          </Field>
          <Field label="Durée (mm:ss)">
            <input className={inputCls} value={duration} onChange={(e) => setDuration(e.target.value)} />
          </Field>
          <Field label="Statut">
            <select className={inputCls} value={status} onChange={(e) => setStatus(e.target.value as RepoVideo["status"])}>
              {statusOptions}
            </select>
          </Field>
        </div>
      </Modal>
    </Card>
  );
}

/* ------------------------------ QCM sessions ------------------------------ */

function SessionCard({ item, coursePath, previewTo }: { item: RepoQcmSession; coursePath: string; previewTo: string }) {
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(false);
  const questions = useQcmQuestions(item.id);
  const [label, setLabel] = useState(item.label);
  const [year, setYear] = useState(String(item.year));
  const [type, setType] = useState(item.type);
  useEffect(() => {
    if (!editing) return;
    setLabel(item.label);
    setYear(String(item.year));
    setType(item.type);
  }, [editing, item]);

  return (
    <Card>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="flex w-full items-center justify-between gap-3 text-left"
      >
        <span className="min-w-0">
          <span className="font-medium">{item.label}</span>
          <span className="ml-2 text-xs text-muted-foreground">{item.type} · {item.year}</span>
        </span>
        <span className="flex shrink-0 items-center gap-2">
          <SourceBadge source={item.source} />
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
            questions.map((q) => <QuestionRow key={q.id} item={q} sessionLabel={item.label} />)
          )}
        </ul>
      )}

      <div className="mt-3 flex justify-end">
        <ItemMenu
          target={{ type: "qcm_session", id: item.id, title: item.label, source: item.source === "demo" ? "mock" : "local", path: coursePath }}
          previewTo={previewTo}
          onEdit={() => setEditing(true)}
          onDuplicate={() => duplicateQcmSession(item)}
          removeLocal={() => {
            questions.forEach((q) => removeLocal.qcm_question(q.id));
            removeLocal.qcm_session(item.id);
          }}
        >
          {[{ label: "question(s)", count: questions.length }]}
        </ItemMenu>
      </div>

      <Modal
        open={editing}
        onClose={() => setEditing(false)}
        title="Modifier la session QCM"
        footer={
          <>
            <BtnGhost onClick={() => setEditing(false)}>Annuler</BtnGhost>
            <BtnPrimary
              onClick={() => {
                updateQcmSession(item, { label, year: Number(year) || item.year, type });
                setEditing(false);
              }}
            >
              Enregistrer
            </BtnPrimary>
          </>
        }
      >
        <div className="space-y-3">
          <Field label="Libellé">
            <input className={inputCls} value={label} onChange={(e) => setLabel(e.target.value)} />
          </Field>
          <Field label="Type">
            <select className={inputCls} value={type} onChange={(e) => setType(e.target.value as RepoQcmSession["type"])}>
              <option value="Normal">Normal</option>
              <option value="Rattrapage">Rattrapage</option>
            </select>
          </Field>
          <Field label="Année">
            <input className={inputCls} value={year} onChange={(e) => setYear(e.target.value)} />
          </Field>
        </div>
      </Modal>
    </Card>
  );
}

function QuestionRow({ item, sessionLabel }: { item: RepoQcmQuestion; sessionLabel: string }) {
  const [editing, setEditing] = useState(false);
  const [text, setText] = useState(item.text);
  const [number, setNumber] = useState(item.originalNumber);
  useEffect(() => {
    if (!editing) return;
    setText(item.text);
    setNumber(item.originalNumber);
  }, [editing, item]);

  return (
    <li className="rounded-xl bg-glass px-3 py-2">
      <div className="flex items-start justify-between gap-2">
        <p className="min-w-0 text-sm">
          <span className="text-muted-foreground">{item.originalNumber}.</span> {item.text}
        </p>
        <SourceBadge source={item.source} />
      </div>
      <p className="mt-1 text-xs text-muted-foreground">
        {item.type === "single" ? "Réponse unique" : "Réponses multiples"} ·{" "}
        {item.propositions.filter((p) => p.correct).length} correcte(s)
      </p>
      <div className="mt-2 flex justify-end">
        <ItemMenu
          target={{
            type: "qcm_question",
            id: item.id,
            title: `${item.originalNumber} — ${item.text.slice(0, 40)}`,
            source: item.source === "demo" ? "mock" : "local",
            path: sessionLabel,
          }}
          onEdit={() => setEditing(true)}
          removeLocal={() => removeLocal.qcm_question(item.id)}
          warnings={["Cette question peut être utilisée dans un examen complet : elle en sera retirée."]}
        />
      </div>

      <Modal
        open={editing}
        onClose={() => setEditing(false)}
        title="Modifier la question QCM"
        footer={
          <>
            <BtnGhost onClick={() => setEditing(false)}>Annuler</BtnGhost>
            <BtnPrimary
              onClick={() => {
                updateQcmQuestion(item, { text, originalNumber: number });
                setEditing(false);
              }}
            >
              Enregistrer
            </BtnPrimary>
          </>
        }
      >
        <div className="space-y-3">
          <Field label="Numéro d'origine">
            <input className={inputCls} value={number} onChange={(e) => setNumber(e.target.value)} />
          </Field>
          <Field label="Énoncé">
            <textarea className={inputCls} rows={4} value={text} onChange={(e) => setText(e.target.value)} />
          </Field>
          <div className="space-y-1 text-xs text-muted-foreground">
            {item.propositions.map((p) => (
              <p key={p.key}>
                <span className="uppercase">{p.key}</span>. {p.text} {p.correct ? "✓" : ""}
              </p>
            ))}
          </div>
        </div>
      </Modal>
    </li>
  );
}

/* -------------------------------- layout ---------------------------------- */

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
