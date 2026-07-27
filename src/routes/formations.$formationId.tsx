import { createFileRoute, Link, notFound, useNavigate } from "@tanstack/react-router";
import {
  ChevronLeft,
  ChevronRight,
  FileText,
  Menu,
  PlayCircle,
  Search,
  X,
} from "lucide-react";
import { lazy, Suspense, useEffect, useMemo, useState } from "react";

import { VideoPlayer } from "@/components/course/VideoPlayer";
import { useAuthUser } from "@/lib/auth-state";
import {
  getCompletedItemIds,
  getCurrentItemId,
  getFormationById,
  getFormationProgressPercent,
  getItemsForFormation,
  markItemCompleted,
  setCurrentItemId,
  type FormationItem,
} from "@/lib/formations";
import { cn } from "@/lib/utils";

const PdfViewer = lazy(() =>
  import("@/components/course/PdfViewer").then((m) => ({ default: m.PdfViewer })),
);

export const Route = createFileRoute("/formations/$formationId")({
  head: ({ params }) => {
    const f = getFormationById(params.formationId);
    const title = f ? `${f.title} — Formation — MedLearn` : "Formation — MedLearn";
    return {
      meta: [
        { title },
        { name: "description", content: f?.description ?? "Formation MedLearn." },
        { property: "og:title", content: title },
        { property: "og:description", content: f?.description ?? "Formation MedLearn." },
      ],
    };
  },
  loader: ({ params }) => {
    const formation = getFormationById(params.formationId);
    if (!formation) throw notFound();
    return { formation };
  },
  component: FormationDetailRoute,
});

function FormationDetailRoute() {
  const { formation } = Route.useLoaderData();
  const navigate = useNavigate();
  const { isAuthenticated, ready } = useAuthUser();

  const items = useMemo(() => getItemsForFormation(formation.id), [formation.id]);

  const [currentId, setCurrentIdState] = useState<string | null>(null);
  const [completed, setCompleted] = useState<string[]>([]);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [query, setQuery] = useState("");

  useEffect(() => {
    const saved = getCurrentItemId(formation.id);
    setCurrentIdState(saved && items.some((i) => i.id === saved) ? saved : items[0]?.id ?? null);
    setCompleted(getCompletedItemIds(formation.id));
  }, [formation.id, items]);

  // Access gate: authenticated + owned
  useEffect(() => {
    if (!ready) return;
    if (!isAuthenticated || formation.accessState !== "unlocked") {
      navigate({ to: "/formations" });
    }
  }, [ready, isAuthenticated, formation.accessState, navigate]);

  const current = items.find((i) => i.id === currentId) ?? null;
  const currentIdx = current ? items.findIndex((i) => i.id === current.id) : -1;
  const nextItem = currentIdx >= 0 ? items[currentIdx + 1] ?? null : null;
  const prevItem = currentIdx > 0 ? items[currentIdx - 1] : null;
  const percent = items.length ? Math.round((completed.length / items.length) * 100) : 0;

  const selectItem = (id: string) => {
    setCurrentIdState(id);
    setCurrentItemId(formation.id, id);
    setDrawerOpen(false);
  };

  const handleCompleted = (id: string) => {
    markItemCompleted(formation.id, id);
    setCompleted(getCompletedItemIds(formation.id));
  };

  const filteredItems = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter((i) => i.title.toLowerCase().includes(q));
  }, [items, query]);

  if (!ready || !isAuthenticated || formation.accessState !== "unlocked") return null;

  return (
    <main className="relative w-full px-4 pb-16 pt-24 sm:px-6 sm:pt-28 lg:px-8">
      <div className="mx-auto w-full max-w-7xl">
        <nav aria-label="Fil d'Ariane" className="text-xs text-muted-foreground">
          <ol className="flex flex-wrap items-center gap-1.5">
            <li>
              <Link to="/formations" className="transition-colors hover:text-primary">
                Formations
              </Link>
            </li>
            <li aria-hidden>›</li>
            <li className="text-foreground">{formation.title}</li>
          </ol>
        </nav>

        <header className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-3xl">
            <h1 className="text-2xl font-semibold text-foreground sm:text-3xl">{formation.title}</h1>
            <p className="mt-2 text-sm text-muted-foreground">{formation.description}</p>
          </div>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="inline-flex h-9 items-center gap-2 rounded-full border border-glass-border bg-card px-3 text-xs text-foreground lg:hidden"
            >
              <Menu className="size-4" /> Sommaire
            </button>
            <div className="min-w-[160px]">
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span>Progression</span>
                <span className="tabular-nums text-primary">{percent}%</span>
              </div>
              <div className="mt-1 h-px w-full overflow-hidden rounded-full bg-glass-border">
                <div className="h-full bg-primary transition-all duration-500" style={{ width: `${percent}%` }} />
              </div>
            </div>
          </div>
        </header>

        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-[320px,1fr]">
          {/* Sidebar desktop */}
          <aside className="hidden lg:block">
            <div className="sticky top-24 max-h-[calc(100vh-7rem)] overflow-hidden rounded-2xl border border-glass-border bg-card">
              <PlaylistPanel
                items={filteredItems}
                allItems={items}
                completed={completed}
                currentId={current?.id ?? null}
                onSelect={selectItem}
                query={query}
                setQuery={setQuery}
              />
            </div>
          </aside>

          {/* Main content */}
          <section className="min-w-0">
            {current ? (
              <ItemContent
                key={current.id}
                item={current}
                nextItem={nextItem}
                prevItem={prevItem}
                onComplete={() => handleCompleted(current.id)}
                onNext={() => nextItem && selectItem(nextItem.id)}
                onPrev={() => prevItem && selectItem(prevItem.id)}
              />
            ) : (
              <div className="flex flex-col items-center justify-center gap-2 rounded-2xl border border-glass-border bg-card/60 px-6 py-20 text-center">
                <h3 className="text-lg font-semibold text-foreground">
                  Cette formation sera bientôt disponible.
                </h3>
                <p className="text-sm text-muted-foreground">
                  Le contenu est en cours de préparation.
                </p>
              </div>
            )}
          </section>
        </div>
      </div>

      {/* Mobile drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-[80] lg:hidden" role="dialog" aria-modal="true">
          <div className="absolute inset-0 bg-background/70 backdrop-blur-sm" onClick={() => setDrawerOpen(false)} />
          <div className="absolute inset-y-0 left-0 flex w-[86%] max-w-sm flex-col overflow-hidden border-r border-glass-border bg-card">
            <div className="flex items-center justify-between border-b border-glass-border px-4 py-3">
              <h2 className="text-sm font-semibold text-foreground">Sommaire</h2>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label="Fermer"
                className="inline-flex size-8 items-center justify-center rounded-full text-muted-foreground hover:bg-primary/10 hover:text-primary"
              >
                <X className="size-4" />
              </button>
            </div>
            <PlaylistPanel
              items={filteredItems}
              allItems={items}
              completed={completed}
              currentId={current?.id ?? null}
              onSelect={selectItem}
              query={query}
              setQuery={setQuery}
            />
          </div>
        </div>
      )}
    </main>
  );
}

function PlaylistPanel({
  items,
  allItems,
  completed,
  currentId,
  onSelect,
  query,
  setQuery,
}: {
  items: FormationItem[];
  allItems: FormationItem[];
  completed: string[];
  currentId: string | null;
  onSelect: (id: string) => void;
  query: string;
  setQuery: (v: string) => void;
}) {
  const chapters = useMemo(() => {
    const map = new Map<string, FormationItem[]>();
    for (const it of items) {
      const arr = map.get(it.chapter) ?? [];
      arr.push(it);
      map.set(it.chapter, arr);
    }
    return Array.from(map.entries());
  }, [items]);

  const currentChapter = allItems.find((i) => i.id === currentId)?.chapter ?? null;
  const [openChapters, setOpenChapters] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (currentChapter) setOpenChapters((prev) => ({ ...prev, [currentChapter]: true }));
  }, [currentChapter]);

  const toggle = (name: string) => setOpenChapters((prev) => ({ ...prev, [name]: !prev[name] }));

  return (
    <div className="flex h-full flex-col">
      <div className="border-b border-glass-border p-3">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Rechercher..."
            className="h-9 w-full rounded-full border border-glass-border bg-background/60 pl-9 pr-3 text-xs text-foreground outline-none focus:border-primary/60"
          />
        </div>
      </div>
      <div className="flex-1 overflow-y-auto p-2">
        {chapters.length === 0 && (
          <p className="px-3 py-6 text-center text-xs text-muted-foreground">Aucun résultat.</p>
        )}
        {chapters.map(([name, list]) => {
          const open = openChapters[name] ?? true;
          return (
            <div key={name} className="mb-1">
              <button
                type="button"
                onClick={() => toggle(name)}
                className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground transition-colors hover:text-foreground"
              >
                <span>{name}</span>
                <ChevronRight
                  className={cn("size-3.5 transition-transform", open && "rotate-90")}
                />
              </button>
              {open && (
                <ul className="mt-1 space-y-0.5">
                  {list.map((it) => {
                    const isCurrent = it.id === currentId;
                    const isDone = completed.includes(it.id);
                    const Icon = it.type === "video" ? PlayCircle : FileText;
                    return (
                      <li key={it.id}>
                        <button
                          type="button"
                          onClick={() => onSelect(it.id)}
                          className={cn(
                            "flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm transition-colors",
                            isCurrent
                              ? "bg-primary/10 text-primary"
                              : "text-foreground/85 hover:bg-primary/5 hover:text-foreground",
                          )}
                        >
                          <Icon
                            className={cn(
                              "size-4 shrink-0",
                              isCurrent ? "text-primary" : "text-muted-foreground",
                            )}
                          />
                          <span className="flex-1 truncate">{it.title}</span>
                          {isDone && (
                            <span
                              className="size-1.5 shrink-0 rounded-full bg-primary"
                              aria-label="Terminé"
                            />
                          )}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function ItemContent({
  item,
  nextItem,
  prevItem,
  onComplete,
  onNext,
  onPrev,
}: {
  item: FormationItem;
  nextItem: FormationItem | null;
  prevItem: FormationItem | null;
  onComplete: () => void;
  onNext: () => void;
  onPrev: () => void;
}) {
  const [showNext, setShowNext] = useState(false);

  useEffect(() => {
    setShowNext(false);
  }, [item.id]);

  return (
    <div className="flex flex-col gap-5">
      {item.type === "video" ? (
        <VideoPlayer
          src={item.url}
          onProgress={(cur, dur) => {
            if (dur && cur / dur >= 0.9) onComplete();
          }}
          onEnded={() => {
            onComplete();
            setShowNext(true);
          }}
          className="w-full"
        />
      ) : (
        <Suspense
          fallback={
            <div className="flex items-center justify-center rounded-2xl border border-glass-border bg-card/60 py-24 text-sm text-muted-foreground">
              Chargement du document…
            </div>
          }
        >
          <PdfViewer
            courseId={`formation:${item.formationId}:${item.id}`}
            pdfUrl={item.url}
            printAllowed
          />
        </Suspense>
      )}

      <div className="rounded-2xl border border-glass-border bg-card/60 p-5">
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1 rounded-full border border-glass-border bg-background/60 px-2.5 py-1">
            {item.type === "video" ? <PlayCircle className="size-3.5" /> : <FileText className="size-3.5" />}
            {item.type === "video" ? "Vidéo" : "PDF"}
          </span>
          <span>{item.chapter}</span>
        </div>
        <h2 className="mt-3 text-xl font-semibold text-foreground">{item.title}</h2>
        {item.description && (
          <p className="mt-2 text-sm text-muted-foreground">{item.description}</p>
        )}

        {item.type === "video" && (
          <div className="mt-5">
            <label htmlFor={`notes-${item.id}`} className="text-xs font-medium text-muted-foreground">
              Mes notes
            </label>
            <NotesArea itemId={item.id} />
          </div>
        )}
      </div>

      {showNext && nextItem && (
        <div className="flex flex-col items-start justify-between gap-3 rounded-2xl border border-primary/30 bg-primary/5 p-5 sm:flex-row sm:items-center">
          <div>
            <p className="text-xs uppercase tracking-wider text-muted-foreground">Item suivant</p>
            <p className="mt-1 text-sm font-medium text-foreground">{nextItem.title}</p>
          </div>
          <button
            type="button"
            onClick={onNext}
            className="inline-flex h-10 items-center gap-2 rounded-full bg-primary px-5 text-sm font-medium text-primary-foreground transition-transform hover:scale-[1.02]"
          >
            Continuer <ChevronRight className="size-4" />
          </button>
        </div>
      )}

      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={onPrev}
          disabled={!prevItem}
          className="inline-flex h-10 items-center gap-2 rounded-full border border-glass-border bg-card px-4 text-sm text-foreground transition-colors hover:border-primary/50 hover:text-primary disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-glass-border disabled:hover:text-foreground"
        >
          <ChevronLeft className="size-4" /> Précédent
        </button>
        <button
          type="button"
          onClick={() => {
            if (item.type === "pdf") onComplete();
            if (nextItem) onNext();
          }}
          disabled={!nextItem}
          className="inline-flex h-10 items-center gap-2 rounded-full bg-primary px-4 text-sm font-medium text-primary-foreground transition-transform hover:scale-[1.02] disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:scale-100"
        >
          Suivant <ChevronRight className="size-4" />
        </button>
      </div>
    </div>
  );
}

const NOTES_KEY = "medlearn:formation-notes";

function NotesArea({ itemId }: { itemId: string }) {
  const [value, setValue] = useState("");

  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      const map = JSON.parse(window.localStorage.getItem(NOTES_KEY) ?? "{}") as Record<string, string>;
      setValue(map[itemId] ?? "");
    } catch {
      setValue("");
    }
  }, [itemId]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const t = setTimeout(() => {
      try {
        const map = JSON.parse(window.localStorage.getItem(NOTES_KEY) ?? "{}") as Record<string, string>;
        map[itemId] = value;
        window.localStorage.setItem(NOTES_KEY, JSON.stringify(map));
      } catch {
        /* ignore */
      }
    }, 300);
    return () => clearTimeout(t);
  }, [itemId, value]);

  return (
    <textarea
      id={`notes-${itemId}`}
      value={value}
      onChange={(e) => setValue(e.target.value)}
      rows={4}
      placeholder="Prenez vos notes ici. Sauvegarde automatique."
      className="mt-2 w-full resize-y rounded-xl border border-glass-border bg-background/60 p-3 text-sm text-foreground outline-none focus:border-primary/60"
    />
  );
}