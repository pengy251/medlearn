import { useMemo, useState, type ChangeEvent } from "react";
import { Modal, BtnPrimary, BtnGhost } from "./Modal";
import { Field, inputCls } from "./AdminUI";
import { adminContent, useContentSubscribe, type AdminQcmSession } from "@/lib/admin-content";
import { createSemester, createModule, createSubmodule, createCourse } from "@/lib/admin-tree";
import { SEMESTERS } from "@/lib/semesters";
import { getModulesForSemester } from "@/lib/modules";
import { getSubmodulesForModule, getCoursesForSubmodule } from "@/lib/courses";
import { EBOOK_CATEGORIES } from "@/lib/ebooks";

let idSeq = 0;
/** Stable per-item id so editing one row never remounts the others. */
function newId() {
  idSeq += 1;
  return `fc-${idSeq}`;
}

function AutosaveNote() {
  return <p className="text-[0.7rem] italic text-muted-foreground">Enregistré automatiquement</p>;
}

function useOpenState() {
  const [open, setOpen] = useState(false);
  return { open, setOpen };
}

// --------- Semester ---------
export function AddSemesterButton() {
  const { open, setOpen } = useOpenState();
  const [name, setName] = useState("Semestre 1");
  const [code, setCode] = useState("S1");
  const [order, setOrder] = useState(1);
  const [status, setStatus] = useState<"draft" | "published">("draft");
  return (
    <>
      <BtnPrimary onClick={() => setOpen(true)}>+ Ajouter un semestre</BtnPrimary>
      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="Ajouter un semestre"
        footer={
          <>
            <BtnGhost onClick={() => setOpen(false)}>Annuler</BtnGhost>
            <BtnPrimary
              onClick={() => {
                if (!name.trim()) return;
                createSemester({ name: name.trim(), code, order, status });
                setOpen(false);
              }}
            >
              Enregistrer
            </BtnPrimary>
          </>
        }
      >
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Nom"><input className={inputCls} value={name} onChange={(e) => setName(e.target.value)} /></Field>
          <Field label="Code"><input className={inputCls} value={code} onChange={(e) => setCode(e.target.value)} /></Field>
          <Field label="Ordre"><input type="number" className={inputCls} value={order} onChange={(e) => setOrder(Number(e.target.value))} /></Field>
          <Field label="Statut">
            <select className={inputCls} value={status} onChange={(e) => setStatus(e.target.value as "draft" | "published")}>
              <option value="draft">Brouillon</option>
              <option value="published">Publié</option>
            </select>
          </Field>
          <Field label="Image personnalisée">
            <DropZone hint="Glisser une image ici (démo)" />
          </Field>
        </div>
        <AutosaveNote />
      </Modal>
    </>
  );
}

// --------- Module ---------
export function AddModuleButton({ semesterId }: { semesterId: string }) {
  const { open, setOpen } = useOpenState();
  const [sid, setSid] = useState(semesterId);
  const [title, setTitle] = useState("");
  const [order, setOrder] = useState(1);
  const [status, setStatus] = useState<"draft" | "published">("draft");
  return (
    <>
      <BtnPrimary onClick={() => setOpen(true)}>+ Ajouter un module</BtnPrimary>
      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="Ajouter un module"
        footer={
          <>
            <BtnGhost onClick={() => setOpen(false)}>Annuler</BtnGhost>
            <BtnPrimary
              onClick={() => {
                if (!title) return;
                createModule({ semesterId, title: title.trim(), order, status });
                setOpen(false);
              }}
            >
              Enregistrer
            </BtnPrimary>
          </>
        }
      >
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Semestre">
            <select className={inputCls} value={sid} onChange={(e) => setSid(e.target.value)}>
              {SEMESTERS.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
          </Field>
          <Field label="Titre"><input className={inputCls} value={title} onChange={(e) => setTitle(e.target.value)} /></Field>
          <Field label="Ordre"><input type="number" className={inputCls} value={order} onChange={(e) => setOrder(Number(e.target.value))} /></Field>
          <Field label="Statut">
            <select className={inputCls} value={status} onChange={(e) => setStatus(e.target.value as "draft" | "published")}>
              <option value="draft">Brouillon</option>
              <option value="published">Publié</option>
            </select>
          </Field>
          <Field label="Image personnalisée"><DropZone /></Field>
        </div>
        <AutosaveNote />
      </Modal>
    </>
  );
}

// --------- Submodule ---------
export function AddSubmoduleButton({ semesterId, moduleId }: { semesterId: string; moduleId: string }) {
  const { open, setOpen } = useOpenState();
  const [sid, setSid] = useState(semesterId);
  const [mid, setMid] = useState(moduleId);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [order, setOrder] = useState(1);
  const [status, setStatus] = useState<"draft" | "published">("draft");
  const modules = useMemo(() => getModulesForSemester(sid), [sid]);
  return (
    <>
      <BtnPrimary onClick={() => setOpen(true)}>+ Ajouter un sous-module</BtnPrimary>
      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="Ajouter un sous-module"
        footer={
          <>
            <BtnGhost onClick={() => setOpen(false)}>Annuler</BtnGhost>
            <BtnPrimary
              onClick={() => {
                if (!title) return;
                createSubmodule({ semesterId, moduleId, title: title.trim(), description, order, status });
                setOpen(false);
              }}
            >
              Enregistrer
            </BtnPrimary>
          </>
        }
      >
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Semestre">
            <select className={inputCls} value={sid} onChange={(e) => setSid(e.target.value)}>
              {SEMESTERS.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
          </Field>
          <Field label="Module">
            <select className={inputCls} value={mid} onChange={(e) => setMid(e.target.value)}>
              {modules.map((m) => <option key={m.id} value={m.id}>{m.title}</option>)}
              {modules.length === 0 && <option value="">— Aucun —</option>}
            </select>
          </Field>
          <Field label="Titre"><input className={inputCls} value={title} onChange={(e) => setTitle(e.target.value)} /></Field>
          <Field label="Ordre"><input type="number" className={inputCls} value={order} onChange={(e) => setOrder(Number(e.target.value))} /></Field>
          <Field label="Description">
            <textarea className={inputCls} rows={3} value={description} onChange={(e) => setDescription(e.target.value)} />
          </Field>
          <Field label="Statut">
            <select className={inputCls} value={status} onChange={(e) => setStatus(e.target.value as "draft" | "published")}>
              <option value="draft">Brouillon</option>
              <option value="published">Publié</option>
            </select>
          </Field>
        </div>
      </Modal>
    </>
  );
}

// --------- Course ---------
export function AddCourseButton({ semesterId, moduleId, submoduleId }: { semesterId: string; moduleId: string; submoduleId: string }) {
  const { open, setOpen } = useOpenState();
  const [sid, setSid] = useState(semesterId);
  const [mid, setMid] = useState(moduleId);
  const [subId, setSubId] = useState(submoduleId);
  const [title, setTitle] = useState("");
  const [order, setOrder] = useState(1);
  const [status, setStatus] = useState<"draft" | "published">("draft");
  const modules = useMemo(() => getModulesForSemester(sid), [sid]);
  const submodules = useMemo(() => getSubmodulesForModule(mid), [mid]);
  return (
    <>
      <BtnPrimary onClick={() => setOpen(true)}>+ Ajouter un cours</BtnPrimary>
      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="Ajouter un cours"
        footer={
          <>
            <BtnGhost onClick={() => setOpen(false)}>Annuler</BtnGhost>
            <BtnPrimary
              onClick={() => {
                if (!title) return;
                createCourse({ semesterId, moduleId, submoduleId, title: title.trim(), order, status });
                setOpen(false);
              }}
            >
              Enregistrer
            </BtnPrimary>
          </>
        }
      >
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Semestre">
            <select className={inputCls} value={sid} onChange={(e) => setSid(e.target.value)}>
              {SEMESTERS.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
          </Field>
          <Field label="Module">
            <select className={inputCls} value={mid} onChange={(e) => setMid(e.target.value)}>
              {modules.map((m) => <option key={m.id} value={m.id}>{m.title}</option>)}
              {modules.length === 0 && <option value="">— Aucun —</option>}
            </select>
          </Field>
          <Field label="Sous-module">
            <select className={inputCls} value={subId} onChange={(e) => setSubId(e.target.value)}>
              {submodules.map((s) => <option key={s.id} value={s.id}>{s.title}</option>)}
              {submodules.length === 0 && <option value="">— Aucun —</option>}
            </select>
          </Field>
          <Field label="Titre"><input className={inputCls} value={title} onChange={(e) => setTitle(e.target.value)} /></Field>
          <Field label="Ordre"><input type="number" className={inputCls} value={order} onChange={(e) => setOrder(Number(e.target.value))} /></Field>
          <Field label="Statut">
            <select className={inputCls} value={status} onChange={(e) => setStatus(e.target.value as "draft" | "published")}>
              <option value="draft">Brouillon</option>
              <option value="published">Publié</option>
            </select>
          </Field>
        </div>
      </Modal>
    </>
  );
}

// --------- Summary ---------
export function AddSummaryButton({ courseId }: { courseId: string }) {
  const { open, setOpen } = useOpenState();
  const [title, setTitle] = useState("");
  const [pdfName, setPdfName] = useState("");
  const [printAllowed, setPrintAllowed] = useState(true);
  const [status, setStatus] = useState<"draft" | "published">("draft");
  return (
    <>
      <BtnPrimary onClick={() => setOpen(true)}>+ Ajouter un résumé</BtnPrimary>
      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="Ajouter un résumé"
        footer={
          <>
            <BtnGhost onClick={() => setOpen(false)}>Annuler</BtnGhost>
            <BtnPrimary
              onClick={() => {
                if (!title) return;
                adminContent.summaries.add({ courseId, title, pdfName: pdfName || "resume.pdf", printAllowed, status });
                setOpen(false);
              }}
            >
              Enregistrer
            </BtnPrimary>
          </>
        }
      >
        <div className="grid gap-3">
          <Field label="Titre"><input className={inputCls} value={title} onChange={(e) => setTitle(e.target.value)} /></Field>
          <Field label="PDF">
            <DropZone hint="Glisser un PDF ici (démo — pas de stockage réel)" onFile={(f) => setPdfName(f.name)} />
            {pdfName && <span className="text-xs text-muted-foreground">Fichier : {pdfName}</span>}
          </Field>
          <label className="inline-flex items-center gap-2 text-sm">
            <input type="checkbox" checked={printAllowed} onChange={(e) => setPrintAllowed(e.target.checked)} />
            Autoriser l'impression
          </label>
          <Field label="Statut">
            <select className={inputCls} value={status} onChange={(e) => setStatus(e.target.value as "draft" | "published")}>
              <option value="draft">Brouillon</option>
              <option value="published">Publié</option>
            </select>
          </Field>
        </div>
        <AutosaveNote />
      </Modal>
    </>
  );
}

// --------- Flashcards ---------
export function AddFlashcardsButton({ courseId }: { courseId: string }) {
  const { open, setOpen } = useOpenState();
  const [mode, setMode] = useState<"manual" | "bulk">("manual");
  const [cards, setCards] = useState<{ id: string; question: string; answer: string }[]>([
    { id: newId(), question: "", answer: "" },
  ]);

  const [csv, setCsv] = useState("");
  const parsed = useMemo(() => {
    if (mode !== "bulk") return [] as { question: string; answer: string; order: number }[];
    return csv
      .split(/\r?\n/)
      .map((l) => l.split(/[\t;,]/))
      .filter((c) => c[0] && c[1])
      .map((c, i) => ({ question: c[0].trim(), answer: c[1].trim(), order: Number(c[2]) || i + 1 }));
  }, [csv, mode]);

  return (
    <>
      <BtnPrimary onClick={() => setOpen(true)}>+ Ajouter des flashcards</BtnPrimary>
      <Modal
        open={open}
        onClose={() => setOpen(false)}
        size="lg"
        title="Ajouter des flashcards"
        footer={
          <>
            <BtnGhost onClick={() => setOpen(false)}>Annuler</BtnGhost>
            <BtnPrimary
              onClick={() => {
                if (mode === "manual") {
                  adminContent.flashcards.addMany(
                    cards.filter((c) => c.question && c.answer).map((c, i) => ({ courseId, question: c.question, answer: c.answer, order: i + 1 })),
                  );
                } else {
                  adminContent.flashcards.addMany(parsed.map((p) => ({ ...p, courseId })));
                }
                setOpen(false);
              }}
            >
              Enregistrer
            </BtnPrimary>
          </>
        }
      >
        <div className="mb-4 flex gap-2">
          {(["manual", "bulk"] as const).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setMode(m)}
              className={`rounded-full border px-3 py-1.5 text-sm ${mode === m ? "border-primary bg-primary/10 text-primary" : "border-glass-border text-muted-foreground"}`}
            >
              {m === "manual" ? "Manuel" : "Import CSV / Excel"}
            </button>
          ))}
        </div>
        {mode === "manual" ? (
          <div className="space-y-3">
            {cards.map((c, i) => (
              <div key={c.id} className="grid gap-2 rounded-xl border border-glass-border bg-background/40 p-3 sm:grid-cols-2">
                <Field label={`Question ${i + 1}`}>
                  <input className={inputCls} value={c.question} onChange={(e) => setCards((cs) => cs.map((x, j) => (j === i ? { ...x, question: e.target.value } : x)))} />
                </Field>
                <Field label={`Réponse ${i + 1}`}>
                  <input className={inputCls} value={c.answer} onChange={(e) => setCards((cs) => cs.map((x, j) => (j === i ? { ...x, answer: e.target.value } : x)))} />
                </Field>
              </div>
            ))}
            <BtnGhost onClick={() => setCards((cs) => [...cs, { id: newId(), question: "", answer: "" }])}>+ Ajouter une autre carte</BtnGhost>
          </div>
        ) : (
          <div className="space-y-3">
            <p className="text-xs text-muted-foreground">Colle un CSV avec colonnes : Question, Réponse, Ordre (facultatif).</p>
            <textarea className={inputCls} rows={6} value={csv} onChange={(e) => setCsv(e.target.value)} placeholder="Question,Réponse,Ordre" />
            {parsed.length > 0 && (
              <div className="overflow-hidden rounded-xl border border-glass-border">
                <table className="w-full text-sm">
                  <thead className="bg-glass text-xs uppercase tracking-wide text-muted-foreground">
                    <tr><th className="p-2 text-left">Question</th><th className="p-2 text-left">Réponse</th><th className="p-2 text-left">Ordre</th></tr>
                  </thead>
                  <tbody>
                    {parsed.slice(0, 8).map((p, i) => (
                      <tr key={i} className="border-t border-glass-border">
                        <td className="p-2">{p.question}</td><td className="p-2">{p.answer}</td><td className="p-2">{p.order}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <p className="border-t border-glass-border bg-background/40 p-2 text-xs text-muted-foreground">{parsed.length} carte(s) prête(s) à importer.</p>
              </div>
            )}
          </div>
        )}
        <AutosaveNote />
      </Modal>
    </>
  );
}

// --------- Video ---------
export function AddVideoButton({ courseId }: { courseId: string }) {
  const { open, setOpen } = useOpenState();
  const [title, setTitle] = useState("");
  const [url, setUrl] = useState("");
  const [duration, setDuration] = useState("00:00");
  const [order, setOrder] = useState(1);
  const [chapter, setChapter] = useState("");
  const [status, setStatus] = useState<"draft" | "published">("draft");
  return (
    <>
      <BtnPrimary onClick={() => setOpen(true)}>+ Ajouter une vidéo</BtnPrimary>
      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="Ajouter une vidéo"
        footer={
          <>
            <BtnGhost onClick={() => setOpen(false)}>Annuler</BtnGhost>
            <BtnPrimary
              onClick={() => {
                if (!title) return;
                adminContent.videos.add({ courseId, title, url, duration, order, chapter, status });
                setOpen(false);
              }}
            >
              Enregistrer
            </BtnPrimary>
          </>
        }
      >
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Titre"><input className={inputCls} value={title} onChange={(e) => setTitle(e.target.value)} /></Field>
          <Field label="URL privée / fichier">
            <input className={inputCls} value={url} onChange={(e) => setUrl(e.target.value)} placeholder="Lien privé ou nom de fichier" />
          </Field>
          <Field label="Miniature"><DropZone hint="Glisser une image" /></Field>
          <Field label="Durée"><input className={inputCls} value={duration} onChange={(e) => setDuration(e.target.value)} /></Field>
          <Field label="Ordre"><input type="number" className={inputCls} value={order} onChange={(e) => setOrder(Number(e.target.value))} /></Field>
          <Field label="Chapitre (facultatif)"><input className={inputCls} value={chapter} onChange={(e) => setChapter(e.target.value)} /></Field>
          <Field label="Statut">
            <select className={inputCls} value={status} onChange={(e) => setStatus(e.target.value as "draft" | "published")}>
              <option value="draft">Brouillon</option>
              <option value="published">Publié</option>
            </select>
          </Field>
        </div>
        <p className="mt-3 text-xs text-muted-foreground">Le drag-and-drop pour réordonner la playlist sera activé côté cours.</p>
        <AutosaveNote />
      </Modal>
    </>
  );
}

// --------- QCM Session ---------
function QcmSessionModal({
  open,
  courseId,
  onClose,
  onCreated,
}: {
  open: boolean;
  courseId: string;
  onClose: () => void;
  onCreated?: (sessionId: string) => void;
}) {
  const [type, setType] = useState<"Normal" | "Rattrapage">("Normal");
  const [year, setYear] = useState(new Date().getFullYear());
  const label = `${type} ${year}`;
  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Ajouter une session QCM"
      footer={
        <>
          <BtnGhost onClick={onClose}>Annuler</BtnGhost>
          <BtnPrimary
            onClick={() => {
              const newId = adminContent.qcmSessions.add({ courseId, type, year, label });
              onCreated?.(newId);
              onClose();
            }}
          >
            Enregistrer
          </BtnPrimary>
        </>
      }
    >
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="Type">
          <select className={inputCls} value={type} onChange={(e) => setType(e.target.value as "Normal" | "Rattrapage")}>
            <option>Normal</option>
            <option>Rattrapage</option>
          </select>
        </Field>
        <Field label="Année"><input type="number" className={inputCls} value={year} onChange={(e) => setYear(Number(e.target.value))} /></Field>
        <Field label="Libellé (auto)"><input className={inputCls} value={label} readOnly /></Field>
      </div>
    </Modal>
  );
}

export function AddQcmSessionButton({ courseId }: { courseId: string }) {
  const { open, setOpen } = useOpenState();
  return (
    <>
      <BtnPrimary onClick={() => setOpen(true)}>+ Ajouter une session QCM</BtnPrimary>
      <QcmSessionModal open={open} courseId={courseId} onClose={() => setOpen(false)} />
    </>
  );
}

// --------- QCM Question ---------
export function AddQcmQuestionButton({ courseId }: { courseId: string }) {
  const [open, setOpen] = useState(false);
  const [sessionModal, setSessionModal] = useState(false);
  const sessions = useContentSubscribe<AdminQcmSession[]>(() => adminContent.qcmSessions.list(courseId));
  const [sessionId, setSessionId] = useState("");
  const effectiveSessionId = sessionId || sessions[0]?.id || "";
  const [originalNumber, setOriginalNumber] = useState("Q1");
  const [text, setText] = useState("");
  const [type, setType] = useState<"single" | "multiple">("single");
  const [proofSource, setProofSource] = useState("");
  const [propositions, setPropositions] = useState<{ key: string; text: string; correct: boolean }[]>(
    ["A", "B", "C", "D", "E"].map((k) => ({ key: k, text: "", correct: false })),
  );

  const save = (thenAnother: boolean) => {
    if (!effectiveSessionId || !text) return;
    adminContent.qcmQuestions.add({
      sessionId: effectiveSessionId,
      originalNumber,
      text,
      type,
      propositions,
      proofSource,
      order: adminContent.qcmQuestions.list(effectiveSessionId).length + 1,
      status: "draft",
    });
    if (thenAnother) {
      setText("");
      setPropositions(["A", "B", "C", "D", "E"].map((k) => ({ key: k, text: "", correct: false })));
    } else {
      setOpen(false);
    }
  };

  return (
    <>
      <BtnPrimary onClick={() => setOpen(true)}>+ Ajouter une question QCM</BtnPrimary>
      <Modal
        open={open}
        onClose={() => setOpen(false)}
        size="lg"
        title="Ajouter une question QCM"
        footer={
          <>
            <BtnGhost onClick={() => setOpen(false)}>Annuler</BtnGhost>
            <BtnPrimary disabled={sessions.length === 0} onClick={() => save(false)}>Enregistrer</BtnPrimary>
            <BtnPrimary disabled={sessions.length === 0} onClick={() => save(true)}>Enregistrer et ajouter la suivante</BtnPrimary>
          </>
        }
      >
        {sessions.length === 0 && (
          <div className="mb-4 rounded-xl border border-primary/30 bg-primary/10 p-4">
            <p className="text-sm text-foreground">
              Vous devez d'abord créer une session QCM avant d'ajouter des questions.
            </p>
            <BtnPrimary className="mt-3" onClick={() => setSessionModal(true)}>
              + Créer une session QCM
            </BtnPrimary>
          </div>
        )}
        <div className="space-y-3">
          <div className="grid gap-3 sm:grid-cols-3">
            <Field label="Session">
              <select
                className={inputCls}
                value={effectiveSessionId}
                onChange={(e) => setSessionId(e.target.value)}
                disabled={sessions.length === 0}
              >
                {sessions.length === 0 && <option value="">— Aucune session —</option>}
                {sessions.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
              </select>
            </Field>
            <Field label="Numéro original"><input className={inputCls} value={originalNumber} onChange={(e) => setOriginalNumber(e.target.value)} /></Field>
            <Field label="Type">
              <select className={inputCls} value={type} onChange={(e) => setType(e.target.value as "single" | "multiple")}>
                <option value="single">Réponse unique</option>
                <option value="multiple">Réponses multiples</option>
              </select>
            </Field>
          </div>
          <Field label="Question"><textarea className={inputCls} rows={3} value={text} onChange={(e) => setText(e.target.value)} /></Field>
          <Field label="Image de la question (optionnelle)"><DropZone /></Field>
          <div>
            <p className="text-xs font-medium uppercase tracking-[0.12em] text-muted-foreground">Propositions</p>
            <div className="mt-2 space-y-2">
              {propositions.map((p, i) => (
                <div key={p.key} className="flex items-center gap-2">
                  <span className="w-6 text-sm text-muted-foreground">{p.key}</span>
                  <input className={inputCls} value={p.text} onChange={(e) => setPropositions((arr) => arr.map((x, j) => (j === i ? { ...x, text: e.target.value } : x)))} />
                  <label className="inline-flex items-center gap-1 text-xs">
                    <input type="checkbox" checked={p.correct} onChange={(e) => setPropositions((arr) => arr.map((x, j) => (j === i ? { ...x, correct: e.target.checked } : x)))} />
                    Correct
                  </label>
                </div>
              ))}
            </div>
            <BtnGhost className="mt-2" onClick={() => setPropositions((arr) => [...arr, { key: String.fromCharCode(65 + arr.length), text: "", correct: false }])}>
              Ajouter une proposition
            </BtnGhost>
          </div>
          <Field label="Preuve — source"><input className={inputCls} value={proofSource} onChange={(e) => setProofSource(e.target.value)} placeholder="Livre, page, capture..." /></Field>
          <Field label="Preuve — capture"><DropZone /></Field>
        </div>
        <AutosaveNote />
      </Modal>
      <QcmSessionModal
        open={sessionModal}
        courseId={courseId}
        onClose={() => setSessionModal(false)}
        onCreated={(newId) => setSessionId(newId)}
      />
    </>
  );
}

// --------- Exam ---------
export function AddExamButton({ moduleId }: { moduleId: string }) {
  const { open, setOpen } = useOpenState();
  const [title, setTitle] = useState("");
  const [sessionType, setSessionType] = useState<"Normal" | "Rattrapage">("Normal");
  const [year, setYear] = useState(new Date().getFullYear());
  const [questionCount, setQuestionCount] = useState(60);
  const [timerMinutes, setTimerMinutes] = useState(60);
  const [status, setStatus] = useState<"draft" | "published">("draft");
  return (
    <>
      <BtnPrimary onClick={() => setOpen(true)}>+ Ajouter un examen complet</BtnPrimary>
      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="Ajouter un examen complet"
        footer={
          <>
            <BtnGhost onClick={() => setOpen(false)}>Annuler</BtnGhost>
            <BtnPrimary
              onClick={() => {
                if (!title) return;
                adminContent.exams.add({ moduleId, title, sessionType, year, questionCount, timerMinutes, status });
                setOpen(false);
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
          <Field label="Nombre de questions"><input type="number" className={inputCls} value={questionCount} onChange={(e) => setQuestionCount(Number(e.target.value))} /></Field>
          <Field label="Durée (minutes)"><input type="number" className={inputCls} value={timerMinutes} onChange={(e) => setTimerMinutes(Number(e.target.value))} /></Field>
          <Field label="Statut">
            <select className={inputCls} value={status} onChange={(e) => setStatus(e.target.value as "draft" | "published")}>
              <option value="draft">Brouillon</option>
              <option value="published">Publié</option>
            </select>
          </Field>
        </div>
        <p className="mt-3 text-xs text-muted-foreground">La sélection et le réordonnancement des questions se feront depuis le module concerné.</p>
      </Modal>
    </>
  );
}

// --------- Ebook ---------
export function AddEbookButton() {
  const { open, setOpen } = useOpenState();
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState(EBOOK_CATEGORIES[0]);
  const [pdfName, setPdfName] = useState("");
  const [pages, setPages] = useState(120);
  const [description, setDescription] = useState("");
  const [status, setStatus] = useState<"draft" | "published">("draft");
  return (
    <>
      <BtnPrimary onClick={() => setOpen(true)}>+ Ajouter un e-book</BtnPrimary>
      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="Ajouter un e-book"
        footer={
          <>
            <BtnGhost onClick={() => setOpen(false)}>Annuler</BtnGhost>
            <BtnPrimary
              onClick={() => {
                if (!title) return;
                adminContent.ebooks.add({ title, category, pdfName: pdfName || "ebook.pdf", pages, description, status });
                setOpen(false);
              }}
            >
              Enregistrer
            </BtnPrimary>
          </>
        }
      >
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Titre"><input className={inputCls} value={title} onChange={(e) => setTitle(e.target.value)} /></Field>
          <Field label="Catégorie">
            <select className={inputCls} value={category} onChange={(e) => setCategory(e.target.value as typeof category)}>
              {EBOOK_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </Field>
          <Field label="Couverture"><DropZone /></Field>
          <Field label="PDF">
            <DropZone onFile={(f) => setPdfName(f.name)} />
            {pdfName && <span className="text-xs text-muted-foreground">Fichier : {pdfName}</span>}
          </Field>
          <Field label="Nombre de pages"><input type="number" className={inputCls} value={pages} onChange={(e) => setPages(Number(e.target.value))} /></Field>
          <Field label="Description">
            <textarea className={inputCls} rows={3} value={description} onChange={(e) => setDescription(e.target.value)} />
          </Field>
          <Field label="Statut">
            <select className={inputCls} value={status} onChange={(e) => setStatus(e.target.value as "draft" | "published")}>
              <option value="draft">Brouillon</option>
              <option value="published">Publié</option>
            </select>
          </Field>
        </div>
        <p className="mt-3 text-xs text-muted-foreground">Les e-books publiés restent verrouillés tant qu'un accès n'est pas activé.</p>
      </Modal>
    </>
  );
}

// --------- Formation ---------
export function AddFormationButton() {
  const { open, setOpen } = useOpenState();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [status, setStatus] = useState<"draft" | "published">("draft");
  return (
    <>
      <BtnPrimary onClick={() => setOpen(true)}>+ Ajouter une formation</BtnPrimary>
      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="Ajouter une formation"
        footer={
          <>
            <BtnGhost onClick={() => setOpen(false)}>Annuler</BtnGhost>
            <BtnPrimary
              onClick={() => {
                if (!title) return;
                adminContent.formations.add({ title, description, chapters: [], status });
                setOpen(false);
              }}
            >
              Enregistrer
            </BtnPrimary>
          </>
        }
      >
        <div className="grid gap-3">
          <Field label="Titre"><input className={inputCls} value={title} onChange={(e) => setTitle(e.target.value)} /></Field>
          <Field label="Miniature"><DropZone /></Field>
          <Field label="Description">
            <textarea className={inputCls} rows={3} value={description} onChange={(e) => setDescription(e.target.value)} />
          </Field>
          <Field label="Statut">
            <select className={inputCls} value={status} onChange={(e) => setStatus(e.target.value as "draft" | "published")}>
              <option value="draft">Brouillon</option>
              <option value="published">Publié</option>
            </select>
          </Field>
        </div>
      </Modal>
    </>
  );
}

// --------- Drop zone ---------
function DropZone({ hint = "Glisser un fichier ici (démo)", onFile }: { hint?: string; onFile?: (f: File) => void }) {
  const [over, setOver] = useState(false);
  const [name, setName] = useState<string | null>(null);
  const onChange = (e: ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (f) {
      setName(f.name);
      onFile?.(f);
    }
  };
  return (
    <label
      onDragOver={(e) => {
        e.preventDefault();
        setOver(true);
      }}
      onDragLeave={() => setOver(false)}
      onDrop={(e) => {
        e.preventDefault();
        setOver(false);
        const f = e.dataTransfer.files?.[0];
        if (f) {
          setName(f.name);
          onFile?.(f);
        }
      }}
      className={`flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed p-4 text-xs transition ${over ? "border-primary bg-primary/5 text-primary" : "border-glass-border text-muted-foreground"}`}
    >
      <span>{name ?? hint}</span>
      <input type="file" className="hidden" onChange={onChange} />
    </label>
  );
}

// helper to derive default course list for pickers if ever needed
export function _coursesUnder(submoduleId: string) {
  return getCoursesForSubmodule(submoduleId);
}