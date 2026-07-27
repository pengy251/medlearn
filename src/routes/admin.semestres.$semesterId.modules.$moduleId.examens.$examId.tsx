import { useEffect, useMemo, useRef, useState } from "react";
import { Link, createFileRoute, useNavigate } from "@tanstack/react-router";

import { PageHeader, Card, Badge, Field, inputCls } from "@/components/admin/AdminUI";
import { NotFoundPanel } from "@/components/admin/ContentCard";
import { Modal, BtnPrimary, BtnGhost, BtnDanger } from "@/components/admin/Modal";
import { useSemester, useModule } from "@/lib/admin-tree";
import {
  useExam,
  useModuleQuestions,
  updateExam,
  duplicateExam,
  deleteExam,
  useModuleQcmStatus,
  useExamOnlyQuestions,
  examQuestionToPool,
  createExamQuestion,
  updateExamQuestion,
  duplicateExamQuestion,
  deleteExamQuestion,
  deleteExamOnlyQuestionsOf,
  copyExamQuestionToCourse,
  type ExamQuestionInput,
  type ModuleQcmStatus,
  type PoolQuestion,
  type TreeExam,
} from "@/lib/admin-exams";
import { listSubmodules, listCourses } from "@/lib/admin-tree";
import { adminContent, type AdminExamQuestion } from "@/lib/admin-content";
import { getSessionsForCourse } from "@/lib/qcm";

export const Route = createFileRoute("/admin/semestres/$semesterId/modules/$moduleId/examens/$examId")({
  component: ExamEditorRoute,
});

function ExamEditorRoute() {
  const { semesterId, moduleId, examId } = Route.useParams();
  const sem = useSemester(semesterId);
  const mod = useModule(semesterId, moduleId);
  const exam = useExam(semesterId, moduleId, examId);
  const pool = useModuleQuestions(semesterId, moduleId);
  const qcmStatus = useModuleQcmStatus(semesterId, moduleId);
  const navigate = useNavigate();

  const examOnly = useExamOnlyQuestions(exam?.id ?? "");

  const [infoOpen, setInfoOpen] = useState(false);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<AdminExamQuestion | null>(null);
  const [addToCourse, setAddToCourse] = useState<AdminExamQuestion | null>(null);
  const [confirmDeleteQ, setConfirmDeleteQ] = useState<AdminExamQuestion | null>(null);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [alsoDeleteOwn, setAlsoDeleteOwn] = useState(false);
  const [preview, setPreview] = useState(false);
  const [saved, setSaved] = useState(false);

  const examOnlyById = useMemo(() => new Map(examOnly.map((q) => [q.id, q])), [examOnly]);
  const byId = useMemo(() => {
    const m = new Map<string, PoolQuestion>();
    for (const q of pool) m.set(q.id, { ...q, source: "course" });
    for (const q of examOnly) m.set(q.id, examQuestionToPool(q));
    return m;
  }, [pool, examOnly]);
  const selected = useMemo(
    () => (exam?.selectedQuestionIds ?? []).map((id) => byId.get(id)).filter(Boolean) as PoolQuestion[],
    [exam, byId],
  );

  if (!sem || !mod || !exam) {
    return (
      <NotFoundPanel
        title="Examen introuvable"
        message="Cet examen n'existe pas ou n'appartient pas à ce module."
        backTo={
          mod && sem
            ? "/admin/semestres/$semesterId/modules/$moduleId"
            : sem
              ? "/admin/semestres/$semesterId"
              : "/admin/semestres"
        }
        backParams={
          mod && sem
            ? { semesterId: sem.slug, moduleId: mod.slug }
            : sem
              ? { semesterId: sem.slug }
              : undefined
        }
        backLabel={mod ? "Retour au module" : "Retour aux semestres"}
      />
    );
  }

  const editable = exam.source === "local";
  const ids = exam.selectedQuestionIds;

  const persistIds = (next: string[]) => {
    if (!editable) return;
    updateExam(exam.id, { selectedQuestionIds: next, questionCount: next.length });
  };

  const move = (index: number, dir: -1 | 1) => {
    const next = [...ids];
    const target = index + dir;
    if (target < 0 || target >= next.length) return;
    [next[index], next[target]] = [next[target], next[index]];
    persistIds(next);
  };

  if (preview) {
    return <ExamPreview exam={exam} questions={selected} onBack={() => setPreview(false)} />;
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
        <Link
          to="/admin/semestres/$semesterId/modules/$moduleId"
          params={{ semesterId: sem.slug, moduleId: mod.slug }}
          className="hover:text-primary"
        >
          {mod.title}
        </Link>
        <span className="mx-1">/</span>
        <span>{exam.title}</span>
      </div>

      <PageHeader
        title={exam.title}
        subtitle={`${exam.sessionType} ${exam.year} · ${ids.length} question${ids.length > 1 ? "s" : ""} · ${exam.timerMinutes} min`}
        actions={
          <>
            <Badge tone={exam.status === "published" ? "success" : "warn"}>
              {exam.status === "published" ? "Publié" : "Brouillon"}
            </Badge>
            <BtnGhost onClick={() => setPreview(true)}>Prévisualiser l'examen</BtnGhost>
          </>
        }
      />

      {!editable && (
        <p className="mb-4 rounded-xl border border-glass-border bg-glass px-3 py-2 text-xs text-muted-foreground">
          Examen de démonstration — lecture seule.
        </p>
      )}

      {editable && (
        <div className="mb-6 flex flex-wrap gap-2">
          <BtnGhost onClick={() => setInfoOpen(true)}>Modifier les informations</BtnGhost>
          <BtnPrimary onClick={() => setPickerOpen(true)}>Sélectionner depuis les cours</BtnPrimary>
          <BtnPrimary
            onClick={() => {
              setEditing(null);
              setFormOpen(true);
            }}
          >
            Créer une question pour cet examen
          </BtnPrimary>
          <BtnGhost
            onClick={() => {
              updateExam(exam.id, { questionCount: ids.length });
              setSaved(true);
              window.setTimeout(() => setSaved(false), 2000);
            }}
          >
            Enregistrer
          </BtnGhost>
          {exam.status === "published" ? (
            <BtnGhost onClick={() => updateExam(exam.id, { status: "draft" })}>Repasser en brouillon</BtnGhost>
          ) : (
            <BtnGhost onClick={() => updateExam(exam.id, { status: "published" })}>Publier</BtnGhost>
          )}
          <BtnGhost
            onClick={() => {
              const copy = duplicateExam(exam);
              navigate({
                to: "/admin/semestres/$semesterId/modules/$moduleId/examens/$examId",
                params: { semesterId: sem.slug, moduleId: mod.slug, examId: copy.slug ?? copy.id },
              });
            }}
          >
            Dupliquer l'examen
          </BtnGhost>
          <BtnDanger onClick={() => setDeleteOpen(true)}>Supprimer l'examen</BtnDanger>
          {saved && <span className="self-center text-xs text-primary">Enregistré.</span>}
        </div>
      )}

      <h2 className="mb-2 text-sm font-medium uppercase tracking-[0.14em] text-muted-foreground">
        Questions de l'examen ({ids.length})
      </h2>

      {selected.length === 0 ? (
        <Card>
          <p className="text-sm text-muted-foreground">
            Aucune question sélectionnée pour le moment.
          </p>
        </Card>
      ) : (
        <ol className="flex flex-col gap-2">
          {selected.map((q, i) => {
            const own = examOnlyById.get(q.id) ?? null;
            return (
              <li key={q.id}>
                <Card className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge tone={own ? "info" : "neutral"}>
                        {own ? "Question propre à l'examen" : "Cours"}
                      </Badge>
                      {own && (
                        <Badge tone={own.status === "published" ? "success" : "warn"}>
                          {own.status === "published" ? "Publiée" : "Brouillon"}
                        </Badge>
                      )}
                    </div>
                    <p className="mt-2 text-sm font-medium">
                      <span className="mr-2 text-muted-foreground">{i + 1}.</span>
                      {q.originalNumber} — {q.text.length > 110 ? `${q.text.slice(0, 110)}…` : q.text}
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {own
                        ? "Créée directement dans cet examen"
                        : `${q.submoduleTitle} · ${q.courseTitle} · ${q.sessionLabel}`}{" "}
                      · {q.type === "single" ? "Réponse unique" : "Réponses multiples"}
                      {q.images.length > 0 ? " · Image" : ""}
                    </p>
                  </div>
                  {editable && (
                    <div className="flex flex-wrap gap-2 text-xs">
                      <SmallBtn onClick={() => move(i, -1)} label="Monter">↑</SmallBtn>
                      <SmallBtn onClick={() => move(i, 1)} label="Descendre">↓</SmallBtn>
                      {own ? (
                        <>
                          <TextBtn onClick={() => { setEditing(own); setFormOpen(true); }}>Modifier</TextBtn>
                          <TextBtn
                            onClick={() => {
                              const copy = duplicateExamQuestion(own.id);
                              if (copy) persistIds([...ids, copy.id]);
                            }}
                          >
                            Dupliquer
                          </TextBtn>
                          <TextBtn onClick={() => setAddToCourse(own)}>Ajouter aussi à un cours</TextBtn>
                          <DangerBtn onClick={() => persistIds(ids.filter((id) => id !== q.id))}>
                            Retirer de l'examen
                          </DangerBtn>
                          <DangerBtn onClick={() => setConfirmDeleteQ(own)}>Supprimer définitivement</DangerBtn>
                        </>
                      ) : (
                        <>
                          <Link
                            to="/admin/semestres/$semesterId/modules/$moduleId/sous-modules/$submoduleId/cours/$courseId"
                            params={{
                              semesterId: sem.slug,
                              moduleId: mod.slug,
                              submoduleId: q.submoduleId,
                              courseId: q.courseId,
                            }}
                            className="rounded-full border border-glass-border bg-glass px-2.5 py-1 text-muted-foreground hover:border-primary/50 hover:text-primary"
                          >
                            Modifier dans le cours
                          </Link>
                          <DangerBtn onClick={() => persistIds(ids.filter((id) => id !== q.id))}>
                            Retirer de l'examen
                          </DangerBtn>
                        </>
                      )}
                    </div>
                  )}
                </Card>
              </li>
            );
          })}
        </ol>
      )}

      <ExamInfoModal
        open={infoOpen}
        exam={exam}
        onClose={() => setInfoOpen(false)}
      />

      <QuestionPicker
        open={pickerOpen}
        pool={pool}
        status={qcmStatus}
        selectedIds={ids}
        semesterSlug={sem.slug}
        moduleSlug={mod.slug}
        onClose={() => setPickerOpen(false)}
        onConfirm={(next) => {
          // Dedupe defensively; the picker draft is already unique.
          persistIds(Array.from(new Set(next)));
          setPickerOpen(false);
        }}
      />

      <ExamQuestionFormModal
        key={editing?.id ?? "new"}
        open={formOpen}
        question={editing}
        nextOrder={ids.length + 1}
        onClose={() => {
          setFormOpen(false);
          setEditing(null);
        }}
        onSave={(input, keepOpen) => {
          if (editing) {
            updateExamQuestion(editing.id, input);
          } else {
            const created = createExamQuestion(exam, input, ids.length + 1);
            persistIds([...ids, created.id]);
          }
          if (!keepOpen) {
            setFormOpen(false);
            setEditing(null);
          } else {
            setEditing(null);
          }
        }}
      />

      <AddToCourseModal
        open={addToCourse !== null}
        question={addToCourse}
        semesterId={mod.semesterId}
        moduleId={mod.id}
        onClose={() => setAddToCourse(null)}
      />

      <Modal
        open={confirmDeleteQ !== null}
        onClose={() => setConfirmDeleteQ(null)}
        title="Supprimer définitivement cette question ?"
        footer={
          <>
            <BtnGhost onClick={() => setConfirmDeleteQ(null)}>Annuler</BtnGhost>
            <BtnDanger
              onClick={() => {
                if (!confirmDeleteQ) return;
                deleteExamQuestion(confirmDeleteQ.id);
                persistIds(ids.filter((id) => id !== confirmDeleteQ.id));
                setConfirmDeleteQ(null);
              }}
            >
              Supprimer définitivement
            </BtnDanger>
          </>
        }
      >
        <p className="text-sm text-muted-foreground">
          Cette question propre à l'examen sera définitivement supprimée.
        </p>
      </Modal>

      <Modal
        open={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        title="Supprimer cet examen ?"
        footer={
          <>
            <BtnGhost onClick={() => setDeleteOpen(false)}>Annuler</BtnGhost>
            <BtnDanger
              onClick={() => {
                if (alsoDeleteOwn) deleteExamOnlyQuestionsOf(exam.id);
                deleteExam(exam.id);
                setDeleteOpen(false);
                navigate({
                  to: "/admin/semestres/$semesterId/modules/$moduleId",
                  params: { semesterId: sem.slug, moduleId: mod.slug },
                });
              }}
            >
              Supprimer
            </BtnDanger>
          </>
        }
      >
        <p className="text-sm text-muted-foreground">
          Cette action est définitive. L'examen « {exam.title} » sera supprimé.
        </p>
        {examOnly.length > 0 && (
          <label className="mt-4 flex items-start gap-2 text-sm">
            <input
              type="checkbox"
              className="mt-1"
              checked={alsoDeleteOwn}
              onChange={(e) => setAlsoDeleteOwn(e.target.checked)}
            />
            <span>
              Supprimer aussi définitivement les {examOnly.length} question
              {examOnly.length > 1 ? "s" : ""} propre{examOnly.length > 1 ? "s" : ""} à cet examen.
            </span>
          </label>
        )}
      </Modal>
    </div>
  );
}

function SmallBtn({ onClick, label, children }: { onClick: () => void; label: string; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      className="rounded-full border border-glass-border bg-glass px-2.5 py-1 text-muted-foreground hover:border-primary/50 hover:text-primary"
    >
      {children}
    </button>
  );
}

function TextBtn({ onClick, children }: { onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="rounded-full border border-glass-border bg-glass px-2.5 py-1 text-muted-foreground hover:border-primary/50 hover:text-primary"
    >
      {children}
    </button>
  );
}

function DangerBtn({ onClick, children }: { onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="rounded-full border border-destructive/40 bg-destructive/10 px-2.5 py-1 text-destructive hover:bg-destructive/20"
    >
      {children}
    </button>
  );
}

/* ------------------------------- info modal ------------------------------ */

function ExamInfoModal({ open, exam, onClose }: { open: boolean; exam: TreeExam; onClose: () => void }) {
  const [title, setTitle] = useState(exam.title);
  const [sessionType, setSessionType] = useState(exam.sessionType);
  const [year, setYear] = useState(exam.year);
  const [timerMinutes, setTimerMinutes] = useState(exam.timerMinutes);
  const [status, setStatus] = useState(exam.status);

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Modifier les informations"
      footer={
        <>
          <BtnGhost onClick={onClose}>Annuler</BtnGhost>
          <BtnPrimary
            onClick={() => {
              if (!title.trim()) return;
              updateExam(exam.id, { title: title.trim(), sessionType, year, timerMinutes, status });
              onClose();
            }}
          >
            Enregistrer
          </BtnPrimary>
        </>
      }
    >
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="Titre"><input className={inputCls} value={title} onChange={(e) => setTitle(e.target.value)} /></Field>
        <Field label="Type de session">
          <select className={inputCls} value={sessionType} onChange={(e) => setSessionType(e.target.value as "Normal" | "Rattrapage")}>
            <option>Normal</option><option>Rattrapage</option>
          </select>
        </Field>
        <Field label="Année"><input type="number" className={inputCls} value={year} onChange={(e) => setYear(Number(e.target.value))} /></Field>
        <Field label="Durée (minutes)"><input type="number" className={inputCls} value={timerMinutes} onChange={(e) => setTimerMinutes(Number(e.target.value))} /></Field>
        <Field label="Statut">
          <select className={inputCls} value={status} onChange={(e) => setStatus(e.target.value as "draft" | "published")}>
            <option value="draft">Brouillon</option>
            <option value="published">Publié</option>
          </select>
        </Field>
      </div>
    </Modal>
  );
}

/* ----------------------------- question picker ---------------------------- */

const actionCls =
  "inline-flex rounded-full bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:opacity-90";
const ghostActionCls =
  "inline-flex rounded-full border border-glass-border bg-glass px-4 py-2 text-sm font-medium text-muted-foreground hover:border-primary/50 hover:text-primary";

function QuestionPicker({
  open,
  pool,
  status,
  selectedIds,
  semesterSlug,
  moduleSlug,
  onClose,
  onConfirm,
}: {
  open: boolean;
  pool: PoolQuestion[];
  status: ModuleQcmStatus;
  selectedIds: string[];
  semesterSlug: string;
  moduleSlug: string;
  onClose: () => void;
  onConfirm: (ids: string[]) => void;
}) {
  const [search, setSearch] = useState("");
  const [sub, setSub] = useState("all");
  const [course, setCourse] = useState("all");
  const [session, setSession] = useState("all");
  const [draft, setDraft] = useState<string[]>(selectedIds);
  const [syncKey, setSyncKey] = useState(selectedIds.join("|"));

  // Re-sync the working selection whenever the persisted selection changes.
  if (open && syncKey !== selectedIds.join("|")) {
    setSyncKey(selectedIds.join("|"));
    setDraft(selectedIds);
  }

  const submodules = useMemo(
    () => Array.from(new Map(pool.map((q) => [q.submoduleId, q.submoduleTitle])).entries()),
    [pool],
  );
  const courses = useMemo(
    () =>
      Array.from(
        new Map(
          pool.filter((q) => sub === "all" || q.submoduleId === sub).map((q) => [q.courseId, q.courseTitle]),
        ).entries(),
      ),
    [pool, sub],
  );
  const sessions = useMemo(
    () =>
      Array.from(
        new Map(
          pool
            .filter((q) => (sub === "all" || q.submoduleId === sub) && (course === "all" || q.courseId === course))
            .map((q) => [q.sessionId, q.sessionLabel]),
        ).entries(),
      ),
    [pool, sub, course],
  );

  const visible = useMemo(
    () =>
      pool.filter(
        (q) =>
          (sub === "all" || q.submoduleId === sub) &&
          (course === "all" || q.courseId === course) &&
          (session === "all" || q.sessionId === session) &&
          (search.trim() === "" ||
            q.text.toLowerCase().includes(search.toLowerCase()) ||
            q.originalNumber.toLowerCase().includes(search.toLowerCase())),
      ),
    [pool, sub, course, session, search],
  );

  const toggle = (id: string) =>
    setDraft((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Ajouter des questions"
      size="lg"
      footer={
        <>
          <BtnGhost onClick={onClose}>Annuler</BtnGhost>
          <BtnPrimary onClick={() => onConfirm(draft)}>Ajouter les questions sélectionnées ({draft.length})</BtnPrimary>
        </>
      }
    >
      {pool.length === 0 ? (
        <div className="text-sm text-muted-foreground">
          <p className="font-medium text-foreground">Aucune question QCM n'est disponible dans ce module.</p>
          <p className="mt-2">
            Créez d'abord un sous-module, un cours, une session QCM et des questions QCM.
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            {!status.submodule && (
              <Link
                to="/admin/semestres/$semesterId/modules/$moduleId"
                params={{ semesterId: semesterSlug, moduleId: moduleSlug }}
                onClick={onClose}
                className={actionCls}
              >
                Créer un sous-module
              </Link>
            )}
            {status.submodule && !status.course && (
              <Link
                to="/admin/semestres/$semesterId/modules/$moduleId/sous-modules/$submoduleId"
                params={{ semesterId: semesterSlug, moduleId: moduleSlug, submoduleId: status.submodule.slug }}
                onClick={onClose}
                className={actionCls}
              >
                Créer un cours
              </Link>
            )}
            {status.course && !status.hasSession && (
              <Link
                to="/admin/semestres/$semesterId/modules/$moduleId/sous-modules/$submoduleId/cours/$courseId"
                params={{
                  semesterId: semesterSlug,
                  moduleId: moduleSlug,
                  submoduleId: status.course.submoduleSlug,
                  courseId: status.course.slug,
                }}
                onClick={onClose}
                className={actionCls}
              >
                Créer une session QCM
              </Link>
            )}
            {status.course && status.hasSession && (
              <Link
                to="/admin/semestres/$semesterId/modules/$moduleId/sous-modules/$submoduleId/cours/$courseId"
                params={{
                  semesterId: semesterSlug,
                  moduleId: moduleSlug,
                  submoduleId: status.course.submoduleSlug,
                  courseId: status.course.slug,
                }}
                onClick={onClose}
                className={actionCls}
              >
                Ajouter des questions QCM
              </Link>
            )}
            <button type="button" onClick={onClose} className={ghostActionCls}>
              Retour à l'examen
            </button>
          </div>
        </div>
      ) : (
        <>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Rechercher">
              <input className={inputCls} value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Texte ou numéro" />
            </Field>
            <Field label="Sous-module">
              <select className={inputCls} value={sub} onChange={(e) => { setSub(e.target.value); setCourse("all"); setSession("all"); }}>
                <option value="all">Tous</option>
                {submodules.map(([id, title]) => <option key={id} value={id}>{title}</option>)}
              </select>
            </Field>
            <Field label="Cours">
              <select className={inputCls} value={course} onChange={(e) => { setCourse(e.target.value); setSession("all"); }}>
                <option value="all">Tous</option>
                {courses.map(([id, title]) => <option key={id} value={id}>{title}</option>)}
              </select>
            </Field>
            <Field label="Session QCM">
              <select className={inputCls} value={session} onChange={(e) => setSession(e.target.value)}>
                <option value="all">Toutes</option>
                {sessions.map(([id, label]) => <option key={id} value={id}>{label}</option>)}
              </select>
            </Field>
          </div>

          <div className="mt-3 flex flex-wrap gap-2 text-xs">
            <BtnGhost onClick={() => setDraft((prev) => Array.from(new Set([...prev, ...visible.map((q) => q.id)])))}>
              Tout sélectionner ({visible.length})
            </BtnGhost>
            <BtnGhost onClick={() => setDraft((prev) => prev.filter((id) => !visible.some((q) => q.id === id)))}>
              Retirer la sélection visible
            </BtnGhost>
          </div>

          <ul className="mt-4 flex max-h-[45vh] flex-col gap-2 overflow-y-auto pr-1">
            {visible.map((q) => {
              const checked = draft.includes(q.id);
              return (
                <li key={q.id}>
                  <label
                    className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3 text-sm transition ${
                      checked ? "border-primary/60 bg-primary/10" : "border-glass-border bg-glass hover:border-primary/40"
                    }`}
                  >
                    <input type="checkbox" checked={checked} onChange={() => toggle(q.id)} className="mt-1" />
                    <span className="min-w-0">
                      <span className="block font-medium">
                        {q.originalNumber} — {q.text.length > 120 ? `${q.text.slice(0, 120)}…` : q.text}
                      </span>
                      <span className="mt-1 block text-xs text-muted-foreground">
                        {q.submoduleTitle} · {q.courseTitle} · {q.sessionLabel} ·{" "}
                        {q.type === "single" ? "Réponse unique" : "Réponses multiples"}
                        {q.images.length > 0 ? " · Image" : ""} ·{" "}
                        {q.status === "published" ? "Publiée" : "Brouillon"}
                      </span>
                    </span>
                  </label>
                </li>
              );
            })}
            {visible.length === 0 && <li className="text-sm text-muted-foreground">Aucune question ne correspond aux filtres.</li>}
          </ul>
        </>
      )}
    </Modal>
  );
}

/* --------------------------------- preview -------------------------------- */

function ExamPreview({ exam, questions, onBack }: { exam: TreeExam; questions: PoolQuestion[]; onBack: () => void }) {
  const [index, setIndex] = useState(0);
  const q = questions[index];

  return (
    <div className="min-w-0">
      <PageHeader
        title={`Prévisualisation — ${exam.title}`}
        subtitle={`${exam.timerMinutes} min · ${questions.length} question${questions.length > 1 ? "s" : ""}`}
        actions={<BtnPrimary onClick={onBack}>Retour à l'éditeur</BtnPrimary>}
      />
      {!q ? (
        <Card><p className="text-sm text-muted-foreground">Aucune question à prévisualiser.</p></Card>
      ) : (
        <Card>
          <p className="text-xs text-muted-foreground">Question {index + 1} / {questions.length}</p>
          <p className="mt-3 text-base">{q.text}</p>
          {q.images.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-2">
              {q.images.map((src) => (
                <img key={src} src={src} alt="" className="max-h-48 rounded-lg border border-glass-border" />
              ))}
            </div>
          )}
          <ul className="mt-4 flex flex-col gap-2">
            {q.propositions.map((p) => (
              <li key={p.id} className="rounded-xl border border-glass-border bg-glass px-3 py-2 text-sm">
                <span className="mr-2 font-medium text-primary">{p.label}</span>
                {p.text}
              </li>
            ))}
          </ul>
          <div className="mt-5 flex justify-between gap-2">
            <BtnGhost onClick={() => setIndex((i) => Math.max(0, i - 1))}>Précédente</BtnGhost>
            <BtnGhost onClick={() => setIndex((i) => Math.min(questions.length - 1, i + 1))}>Suivante</BtnGhost>
          </div>
        </Card>
      )}
    </div>
  );
}

/* --------------------- exam-only question creation form -------------------- */

const LETTERS = "ABCDEFGHIJ".split("");

type PropDraft = { key: string; text: string; correct: boolean };

function emptyProps(): PropDraft[] {
  return LETTERS.slice(0, 5).map((k) => ({ key: k.toLowerCase(), text: "", correct: false }));
}

function ExamQuestionFormModal({
  open,
  question,
  nextOrder,
  onClose,
  onSave,
}: {
  open: boolean;
  question: AdminExamQuestion | null;
  nextOrder: number;
  onClose: () => void;
  onSave: (input: ExamQuestionInput, keepOpen: boolean) => void;
}) {
  const [number, setNumber] = useState(question?.originalNumber ?? `Q${nextOrder}`);
  const [text, setText] = useState(question?.text ?? "");
  const [type, setType] = useState<"single" | "multiple">(question?.type ?? "single");
  const [props, setProps] = useState<PropDraft[]>(
    question ? question.propositions.map((p) => ({ ...p })) : emptyProps(),
  );
  const [image, setImage] = useState<string>(question?.image ?? "");
  const [explanation, setExplanation] = useState(question?.explanation ?? "");
  const [proofSource, setProofSource] = useState(question?.proofSource ?? "");
  const [proofImage, setProofImage] = useState(question?.proofImage ?? "");
  const [status, setStatus] = useState<"draft" | "published">(
    (question?.status as "draft" | "published") ?? "draft",
  );
  const [error, setError] = useState<string | null>(null);
  const [order, setOrder] = useState(nextOrder);
  const textRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (!open) return;
    // Fresh creation: align the suggested number with the current exam length.
    if (!question) {
      setOrder(nextOrder);
      setNumber(`Q${nextOrder}`);
    }
    window.setTimeout(() => textRef.current?.focus(), 50);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const reset = (nextNumber: number) => {
    setNumber(`Q${nextNumber}`);
    setText("");
    setType("single");
    setProps(emptyProps());
    setImage("");
    setExplanation("");
    setProofSource("");
    setProofImage("");
    setStatus("draft");
    setError(null);
    textRef.current?.focus();
  };

  const build = (): ExamQuestionInput | null => {
    const filled = props.filter((p) => p.text.trim() !== "");
    if (!text.trim()) {
      setError("Le texte de la question est obligatoire.");
      return null;
    }
    if (filled.length < 2) {
      setError("Deux propositions au minimum sont requises.");
      return null;
    }
    const correct = filled.filter((p) => p.correct);
    if (correct.length === 0) {
      setError("Au moins une réponse correcte est requise.");
      return null;
    }
    if (type === "single" && correct.length !== 1) {
      setError("Une question à réponse unique doit avoir exactement une réponse correcte.");
      return null;
    }
    setError(null);
    return {
      originalNumber: number.trim() || `Q${order}`,
      text: text.trim(),
      type,
      propositions: filled.map((p) => ({ key: p.key, text: p.text.trim(), correct: p.correct })),
      image: image.trim() || null,
      explanation: explanation.trim() || undefined,
      proofSource: proofSource.trim() || undefined,
      proofImage: proofImage.trim() || undefined,
      status,
    };
  };

  const setProp = (key: string, patch: Partial<PropDraft>) =>
    setProps((prev) =>
      prev.map((p) =>
        p.key === key
          ? { ...p, ...patch }
          : patch.correct && type === "single"
            ? { ...p, correct: false }
            : p,
      ),
    );

  return (
    <Modal
      open={open}
      onClose={onClose}
      size="lg"
      title={question ? "Modifier la question de l'examen" : "Créer une question pour cet examen"}
      footer={
        <>
          <BtnGhost onClick={onClose}>Annuler</BtnGhost>
          {!question && (
            <BtnGhost
              onClick={() => {
                const input = build();
                if (!input) return;
                onSave(input, true);
                const next = order + 1;
                setOrder(next);
                reset(next);
              }}
            >
              Enregistrer et ajouter la suivante
            </BtnGhost>
          )}
          <BtnPrimary
            onClick={() => {
              const input = build();
              if (!input) return;
              onSave(input, false);
            }}
          >
            Enregistrer
          </BtnPrimary>
        </>
      }
    >
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="Numéro d'origine (optionnel)">
          <input className={inputCls} value={number} onChange={(e) => setNumber(e.target.value)} />
        </Field>
        <Field label="Type">
          <select className={inputCls} value={type} onChange={(e) => setType(e.target.value as "single" | "multiple")}>
            <option value="single">Réponse unique</option>
            <option value="multiple">Réponses multiples</option>
          </select>
        </Field>
      </div>

      <div className="mt-3">
        <Field label="Texte de la question">
          <textarea
            ref={textRef}
            rows={3}
            className={inputCls}
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Énoncé de la question"
          />
        </Field>
      </div>

      <div className="mt-3">
        <Field label="Image de la question (optionnelle)">
          <input
            className={inputCls}
            value={image}
            onChange={(e) => setImage(e.target.value)}
            placeholder="URL ou nom du fichier"
          />
        </Field>
      </div>

      <p className="mt-5 text-xs font-medium uppercase tracking-[0.14em] text-muted-foreground">Propositions</p>
      <ul className="mt-2 flex flex-col gap-2">
        {props.map((p) => (
          <li key={p.key} className="flex items-center gap-2">
            <span className="w-6 text-sm font-medium text-primary">{p.key.toUpperCase()}</span>
            <input
              className={inputCls}
              value={p.text}
              onChange={(e) => setProp(p.key, { text: e.target.value })}
              placeholder={`Proposition ${p.key.toUpperCase()}`}
            />
            <label className="flex shrink-0 items-center gap-1 text-xs text-muted-foreground">
              <input
                type={type === "single" ? "radio" : "checkbox"}
                name="correct-prop"
                checked={p.correct}
                onChange={(e) => setProp(p.key, { correct: e.target.checked })}
              />
              Correcte
            </label>
          </li>
        ))}
      </ul>
      <BtnGhost
        className="mt-2"
        onClick={() =>
          setProps((prev) => {
            const letter = LETTERS[prev.length];
            if (!letter) return prev;
            return [...prev, { key: letter.toLowerCase(), text: "", correct: false }];
          })
        }
      >
        Ajouter une proposition
      </BtnGhost>

      <div className="mt-4 grid gap-3">
        <Field label="Explication / correction">
          <textarea rows={2} className={inputCls} value={explanation} onChange={(e) => setExplanation(e.target.value)} />
        </Field>
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Source de la preuve (optionnelle)">
            <input className={inputCls} value={proofSource} onChange={(e) => setProofSource(e.target.value)} />
          </Field>
          <Field label="Capture de preuve (optionnelle)">
            <input className={inputCls} value={proofImage} onChange={(e) => setProofImage(e.target.value)} />
          </Field>
        </div>
        <Field label="Statut">
          <select className={inputCls} value={status} onChange={(e) => setStatus(e.target.value as "draft" | "published")}>
            <option value="draft">Brouillon</option>
            <option value="published">Publié</option>
          </select>
        </Field>
      </div>

      {error && <p className="mt-3 text-sm text-destructive">{error}</p>}
    </Modal>
  );
}

/* ----------------------- copy an exam question to a course ---------------- */

function AddToCourseModal({
  open,
  question,
  semesterId,
  moduleId,
  onClose,
}: {
  open: boolean;
  question: AdminExamQuestion | null;
  semesterId: string;
  moduleId: string;
  onClose: () => void;
}) {
  const [sub, setSub] = useState("");
  const [course, setCourse] = useState("");
  const [session, setSession] = useState("");
  const [newSession, setNewSession] = useState("");
  const [done, setDone] = useState(false);

  const subs = useMemo(() => listSubmodules(semesterId, moduleId), [semesterId, moduleId]);
  const courses = useMemo(
    () => (sub ? listCourses(semesterId, moduleId, sub) : []),
    [semesterId, moduleId, sub],
  );
  const sessions = useMemo(
    () =>
      course
        ? [
            ...getSessionsForCourse(course).map((s) => ({ id: s.id, label: s.label })),
            ...adminContent.qcmSessions.list(course).map((s) => ({ id: s.id, label: s.label })),
          ]
        : [],
    [course, open],
  );

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Ajouter aussi à un cours"
      footer={
        <>
          <BtnGhost onClick={onClose}>Annuler</BtnGhost>
          <BtnPrimary
            onClick={() => {
              if (!question || !sub || !course) return;
              let sessionId = session;
              if (!sessionId) {
                if (!newSession.trim()) return;
                sessionId = adminContent.qcmSessions.add({
                  semesterId,
                  moduleId,
                  submoduleId: sub,
                  courseId: course,
                  type: "Normal",
                  year: new Date().getFullYear(),
                  label: newSession.trim(),
                });
              }
              copyExamQuestionToCourse(question, {
                semesterId,
                moduleId,
                submoduleId: sub,
                courseId: course,
                sessionId,
              });
              setDone(true);
              window.setTimeout(() => {
                setDone(false);
                onClose();
              }, 900);
            }}
          >
            Créer la copie dans le cours
          </BtnPrimary>
        </>
      }
    >
      <p className="text-sm text-muted-foreground">
        Une copie sera créée dans le cours choisi. La question de l'examen reste inchangée.
      </p>
      <div className="mt-4 grid gap-3">
        <Field label="Sous-module">
          <select
            className={inputCls}
            value={sub}
            onChange={(e) => {
              setSub(e.target.value);
              setCourse("");
              setSession("");
            }}
          >
            <option value="">Choisir…</option>
            {subs.map((s) => (
              <option key={s.id} value={s.id}>{s.title}</option>
            ))}
          </select>
        </Field>
        <Field label="Cours">
          <select
            className={inputCls}
            value={course}
            onChange={(e) => {
              setCourse(e.target.value);
              setSession("");
            }}
            disabled={!sub}
          >
            <option value="">Choisir…</option>
            {courses.map((c) => (
              <option key={c.id} value={c.id}>{c.title}</option>
            ))}
          </select>
        </Field>
        <Field label="Session QCM">
          <select className={inputCls} value={session} onChange={(e) => setSession(e.target.value)} disabled={!course}>
            <option value="">Créer une nouvelle session…</option>
            {sessions.map((s) => (
              <option key={s.id} value={s.id}>{s.label}</option>
            ))}
          </select>
        </Field>
        {!session && course && (
          <Field label="Nom de la nouvelle session">
            <input
              className={inputCls}
              value={newSession}
              onChange={(e) => setNewSession(e.target.value)}
              placeholder="Normal 2026"
            />
          </Field>
        )}
      </div>
      {done && <p className="mt-3 text-sm text-primary">Copie créée dans le cours.</p>}
    </Modal>
  );
}
