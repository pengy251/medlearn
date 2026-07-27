import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { toast } from "sonner";

import { PageHeader, Card, Badge, EmptyState, inputCls } from "@/components/admin/AdminUI";
import { BtnGhost, BtnDanger } from "@/components/admin/Modal";
import { DeleteConfirmModal } from "@/components/admin/ItemMenu";
import { adminContent } from "@/lib/admin-content";
import {
  restoreItem,
  useArchived,
  deleteItem,
  TYPE_LABELS,
  type LifecycleEntry,
  type LifecycleType,
} from "@/lib/admin-lifecycle";

export const Route = createFileRoute("/admin/archives")({
  head: () => ({
    meta: [
      { title: "Archives — Administration MedLearn" },
      { name: "description", content: "Contenus archivés MedLearn : restauration ou suppression définitive." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: ArchivesPage,
});

/** Temporary local development persistence — replace with Supabase. */
const REMOVERS: Partial<Record<LifecycleType, (id: string) => void>> = {
  semester: (id) => adminContent.semesters.remove(id),
  module: (id) => adminContent.modules.remove(id),
  submodule: (id) => adminContent.submodules.remove(id),
  course: (id) => adminContent.courses.remove(id),
  exam: (id) => {
    adminContent.exams.remove(id);
    adminContent.examQuestions.removeByExam(id);
  },
  exam_question: (id) => adminContent.examQuestions.remove(id),
  qcm_session: (id) => adminContent.qcmSessions.remove(id),
  qcm_question: (id) => adminContent.qcmQuestions.remove(id),
  summary: (id) => adminContent.summaries.remove(id),
  flashcard: (id) => adminContent.flashcards.remove(id),
  video: (id) => adminContent.videos.remove(id),
  ebook: (id) => adminContent.ebooks.remove(id),
  formation: (id) => adminContent.formations.remove(id),
};

function ArchivesPage() {
  const archived = useArchived();
  const [query, setQuery] = useState("");
  const [type, setType] = useState<"all" | LifecycleType>("all");
  const [pending, setPending] = useState<LifecycleEntry | null>(null);

  const list = useMemo(() => {
    const q = query.trim().toLowerCase();
    return archived.filter(
      (e) => (type === "all" || e.type === type) && (!q || e.title.toLowerCase().includes(q)),
    );
  }, [archived, query, type]);

  const types = useMemo(
    () => Array.from(new Set(archived.map((e) => e.type))) as LifecycleType[],
    [archived],
  );

  return (
    <div className="min-w-0">
      <PageHeader
        title="Archives"
        subtitle="Contenus masqués aux étudiants — restaurez-les ou supprimez-les définitivement."
      />

      <div className="mb-4 flex flex-wrap items-center gap-2">
        <input
          className={inputCls + " max-w-xs"}
          placeholder="Rechercher un contenu archivé"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          aria-label="Rechercher dans les archives"
        />
        <select
          className={inputCls + " max-w-[220px]"}
          value={type}
          onChange={(e) => setType(e.target.value as "all" | LifecycleType)}
          aria-label="Filtrer par type"
        >
          <option value="all">Tous les types</option>
          {types.map((t) => (
            <option key={t} value={t}>
              {TYPE_LABELS[t]}
            </option>
          ))}
        </select>
      </div>

      {list.length === 0 ? (
        <EmptyState
          title="Aucun contenu archivé"
          hint="Archivez un contenu depuis son menu « … » pour le retrouver ici."
        />
      ) : (
        <div className="space-y-2">
          {list.map((e) => (
            <Card key={e.key}>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge tone="info">{TYPE_LABELS[e.type]}</Badge>
                    <p className="truncate font-medium">{e.title}</p>
                    {e.source === "mock" && <Badge tone="neutral">Démo</Badge>}
                  </div>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {e.path ? `${e.path} · ` : ""}Archivé le {new Date(e.at).toLocaleDateString("fr-FR")}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <BtnGhost
                    onClick={() => {
                      restoreItem(e.type, e.id);
                      toast.success("Contenu restauré", { description: `« ${e.title} » est de nouveau visible.` });
                    }}
                  >
                    Restaurer
                  </BtnGhost>
                  <BtnDanger onClick={() => setPending(e)}>Supprimer définitivement</BtnDanger>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {pending && (
        <DeleteConfirmModal
          open
          onClose={() => setPending(null)}
          target={{ type: pending.type, id: pending.id, title: pending.title, source: pending.source, path: pending.path }}
          warnings={["Ce contenu ne pourra plus être restauré depuis les archives."]}
          onConfirm={() => {
            deleteItem(
              { type: pending.type, id: pending.id, title: pending.title, source: pending.source, path: pending.path },
              () => REMOVERS[pending.type]?.(pending.id),
            );
            setPending(null);
            toast.success("Contenu supprimé définitivement");
          }}
        />
      )}
    </div>
  );
}
