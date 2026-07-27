import { useState } from "react";
import { Link, createFileRoute, useParams } from "@tanstack/react-router";

import { PageHeader, Card, MockNotice, Field, inputCls, EmptyState } from "@/components/admin/AdminUI";
import { BtnGhost, BtnPrimary, BtnDanger } from "@/components/admin/Modal";
import { adminContent, useContentSubscribe } from "@/lib/admin-content";

export const Route = createFileRoute("/admin/contenu/formations/$formationId")({
  component: FormationEditor,
});

function FormationEditor() {
  const { formationId } = useParams({ from: "/admin/contenu/formations/$formationId" });
  const formation = useContentSubscribe(() => adminContent.formations.get(formationId));
  const [chapterTitle, setChapterTitle] = useState("");
  const [itemTitle, setItemTitle] = useState("");
  const [itemKind, setItemKind] = useState<"video" | "pdf">("video");
  const [chapterId, setChapterId] = useState<string>("");

  if (!formation) {
    return (
      <div>
        <PageHeader title="Formation introuvable" />
        <Link to="/admin/contenu/formations" className="text-sm text-primary">← Retour</Link>
      </div>
    );
  }

  const addChapter = () => {
    if (!chapterTitle) return;
    adminContent.formations.update(formationId, {
      chapters: [...formation.chapters, { id: `ch_${Date.now()}`, title: chapterTitle, items: [] }],
    });
    setChapterTitle("");
  };
  const addItem = () => {
    if (!itemTitle || !chapterId) return;
    adminContent.formations.update(formationId, {
      chapters: formation.chapters.map((c) =>
        c.id === chapterId
          ? { ...c, items: [...c.items, { id: `it_${Date.now()}`, kind: itemKind, title: itemTitle }] }
          : c,
      ),
    });
    setItemTitle("");
  };
  const removeChapter = (id: string) =>
    adminContent.formations.update(formationId, { chapters: formation.chapters.filter((c) => c.id !== id) });
  const move = (id: string, dir: -1 | 1) => {
    const arr = [...formation.chapters];
    const i = arr.findIndex((c) => c.id === id);
    const j = i + dir;
    if (i < 0 || j < 0 || j >= arr.length) return;
    [arr[i], arr[j]] = [arr[j], arr[i]];
    adminContent.formations.update(formationId, { chapters: arr });
  };

  return (
    <div className="min-w-0">
      <div className="mb-3 text-xs text-muted-foreground">
        <Link to="/admin/contenu/formations" className="hover:text-primary">Formations</Link>
        <span className="mx-1">/</span>
        <span>{formation.title}</span>
      </div>
      <PageHeader title={formation.title} subtitle={formation.description || "Éditeur de chapitres"} />
      <MockNotice />

      <Card className="mb-6">
        <div className="flex flex-wrap items-end gap-3">
          <Field label="Nouveau chapitre">
            <input className={inputCls} value={chapterTitle} onChange={(e) => setChapterTitle(e.target.value)} placeholder="Titre du chapitre" />
          </Field>
          <BtnPrimary onClick={addChapter}>Ajouter un chapitre</BtnPrimary>
        </div>
      </Card>

      {formation.chapters.length === 0 ? (
        <EmptyState title="Aucun chapitre" hint="Ajoutez un chapitre pour commencer." />
      ) : (
        <div className="space-y-4">
          {formation.chapters.map((c) => (
            <Card key={c.id}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="font-medium">{c.title}</p>
                <div className="flex gap-2">
                  <BtnGhost onClick={() => move(c.id, -1)}>↑</BtnGhost>
                  <BtnGhost onClick={() => move(c.id, 1)}>↓</BtnGhost>
                  <BtnDanger onClick={() => removeChapter(c.id)}>Supprimer</BtnDanger>
                </div>
              </div>
              <ul className="mt-3 divide-y divide-glass-border text-sm">
                {c.items.map((it) => (
                  <li key={it.id} className="flex items-center justify-between py-2">
                    <span>
                      <span className="mr-2 rounded-full border border-glass-border bg-glass px-2 py-0.5 text-[0.65rem] uppercase tracking-wider text-muted-foreground">
                        {it.kind}
                      </span>
                      {it.title}
                    </span>
                  </li>
                ))}
                {c.items.length === 0 && <li className="py-2 text-xs text-muted-foreground">Aucun élément.</li>}
              </ul>
              <div className="mt-3 flex flex-wrap items-end gap-2">
                <select className={inputCls + " max-w-[110px]"} value={itemKind} onChange={(e) => setItemKind(e.target.value as "video" | "pdf")}>
                  <option value="video">Vidéo</option>
                  <option value="pdf">PDF</option>
                </select>
                <input className={inputCls + " max-w-xs"} placeholder="Titre" value={chapterId === c.id ? itemTitle : ""} onChange={(e) => { setChapterId(c.id); setItemTitle(e.target.value); }} />
                <BtnPrimary onClick={() => { setChapterId(c.id); addItem(); }}>Ajouter</BtnPrimary>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}