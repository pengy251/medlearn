import { createFileRoute, Link } from "@tanstack/react-router";
import { BookOpen, Lock, Search, X } from "lucide-react";
import { useEffect, useMemo, useState } from "react";

import { Reveal } from "@/components/Reveal";
import { cn } from "@/lib/utils";
import { useAuthUser } from "@/lib/auth-state";
import { INSTAGRAM_DM_URL } from "@/lib/navigation";
import {
  EBOOKS,
  EBOOK_CATEGORIES,
  getEbookProgress,
  type Ebook,
  type EbookCategory,
} from "@/lib/ebooks";
import { filterVisible } from "@/lib/admin-lifecycle";

export const Route = createFileRoute("/ebooks/")({
  head: () => ({
    meta: [
      { title: "E-books — MedLearn" },
      {
        name: "description",
        content: "Découvrez notre bibliothèque d'e-books médicaux.",
      },
      { property: "og:title", content: "E-books — MedLearn" },
      {
        property: "og:description",
        content: "La bibliothèque numérique MedLearn.",
      },
    ],
  }),
  component: EbooksPage,
});

type SortOption = "recent" | "alpha" | "progress";

function EbooksPage() {
  const { isAuthenticated } = useAuthUser();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<"all" | EbookCategory>("all");
  const [sort, setSort] = useState<SortOption>("recent");
  const [lockedModal, setLockedModal] = useState<Ebook | null>(null);
  const [purchaseModal, setPurchaseModal] = useState<Ebook | null>(null);
  const [progressTick, setProgressTick] = useState(0);

  // Refresh progress readouts on mount
  useEffect(() => {
    setProgressTick((v) => v + 1);
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    let list = filterVisible("ebook", EBOOKS).filter((b) => {
      if (category !== "all" && b.category !== category) return false;
      if (!q) return true;
      return (
        b.title.toLowerCase().includes(q) || b.category.toLowerCase().includes(q)
      );
    });
    if (sort === "alpha") list = [...list].sort((a, b) => a.title.localeCompare(b.title));
    else if (sort === "recent")
      list = [...list].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    else if (sort === "progress")
      list = [...list].sort((a, b) => {
        const pa = getEbookProgress(a.id);
        const pb = getEbookProgress(b.id);
        const va = pa ? pa.page / (pa.total || a.pages) : 0;
        const vb = pb ? pb.page / (pb.total || b.pages) : 0;
        return vb - va;
      });
    return list;
  }, [query, category, sort, progressTick]);

  const unlocked = useMemo(
    () => (isAuthenticated ? filtered.filter((e) => e.accessState === "unlocked") : []),
    [filtered, isAuthenticated],
  );
  const locked = useMemo(
    () =>
      isAuthenticated
        ? filtered.filter((e) => e.accessState === "locked")
        : filtered,
    [filtered, isAuthenticated],
  );

  const empty = filtered.length === 0;

  return (
    <main className="relative w-full px-5 pb-24 pt-32 sm:px-8 sm:pt-36">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 mx-auto h-[420px] max-w-5xl opacity-60"
        style={{
          background:
            "radial-gradient(60% 60% at 50% 0%, color-mix(in oklab, var(--primary) 18%, transparent), transparent 70%)",
        }}
      />

      <header className="mx-auto mb-10 max-w-3xl text-center sm:mb-12">
        <span className="glass-panel inline-flex rounded-full px-4 py-1.5 text-xs text-muted-foreground">
          Bibliothèque
        </span>
        <h1 className="mt-6 text-3xl font-semibold text-foreground sm:text-4xl">E-books</h1>
        <p className="mx-auto mt-5 max-w-xl text-sm text-muted-foreground sm:text-base">
          Découvrez notre bibliothèque d'e-books médicaux.
        </p>
      </header>

      <div className="mx-auto w-full max-w-6xl">
        {/* Controls */}
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Rechercher un e-book..."
                className="h-11 w-full rounded-full border border-glass-border bg-card pl-9 pr-4 text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground focus:border-primary/60"
              />
            </div>
            <label className="relative inline-flex items-center">
              <span className="sr-only">Trier</span>
              <select
                value={sort}
                onChange={(e) => setSort(e.target.value as SortOption)}
                className="h-11 appearance-none rounded-full border border-glass-border bg-card px-4 pr-9 text-sm text-foreground outline-none focus:border-primary/60"
              >
                <option value="recent">Plus récents</option>
                <option value="alpha">Alphabétique</option>
                <option value="progress">Progression</option>
              </select>
              <span
                aria-hidden
                className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground"
              >
                ▾
              </span>
            </label>
          </div>

          <div className="flex flex-wrap gap-2">
            <CategoryChip
              active={category === "all"}
              onClick={() => setCategory("all")}
              label="Tous"
            />
            {EBOOK_CATEGORIES.map((c) => (
              <CategoryChip
                key={c}
                active={category === c}
                onClick={() => setCategory(c)}
                label={c}
              />
            ))}
          </div>
        </div>

        {/* Grid */}
        <div className="mt-10 flex flex-col gap-14">
          {empty ? (
            <EmptyState />
          ) : isAuthenticated ? (
            <>
              {unlocked.length > 0 && (
                <section>
                  <SectionHeader
                    title="Mes e-books"
                    subtitle="Reprenez votre lecture là où vous vous êtes arrêté."
                  />
                  <EbookGrid>
                    {unlocked.map((book, i) => (
                      <Reveal key={book.id} delay={i * 60}>
                        <UnlockedCard book={book} />
                      </Reveal>
                    ))}
                  </EbookGrid>
                </section>
              )}
              {locked.length > 0 && (
                <section>
                  <SectionHeader
                    title="Autres e-books"
                    subtitle="Débloquez de nouveaux ouvrages pour enrichir votre bibliothèque."
                  />
                  <EbookGrid>
                    {locked.map((book, i) => (
                      <Reveal key={book.id} delay={i * 60}>
                        <LockedCard
                          book={book}
                          onClick={() => setPurchaseModal(book)}
                          ctaLabel="Acheter"
                        />
                      </Reveal>
                    ))}
                  </EbookGrid>
                </section>
              )}
            </>
          ) : (
            <EbookGrid>
              {filtered.map((book, i) => (
                <Reveal key={book.id} delay={i * 60}>
                  <LockedCard book={book} onClick={() => setLockedModal(book)} />
                </Reveal>
              ))}
            </EbookGrid>
          )}
        </div>
      </div>

      {lockedModal && (
        <LockedVisitorModal onClose={() => setLockedModal(null)} />
      )}
      {purchaseModal && (
        <PurchaseModal onClose={() => setPurchaseModal(null)} />
      )}
    </main>
  );
}

function SectionHeader({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <div className="mb-6 max-w-2xl">
      <h2 className="text-xl font-semibold text-foreground sm:text-2xl">{title}</h2>
      <p className="mt-2 text-sm text-muted-foreground">{subtitle}</p>
    </div>
  );
}

function CategoryChip({
  active,
  onClick,
  label,
}: {
  active: boolean;
  onClick: () => void;
  label: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "rounded-full border px-3.5 py-1.5 text-xs transition-colors",
        active
          ? "border-primary/60 bg-primary/10 text-primary"
          : "border-glass-border bg-card text-muted-foreground hover:border-primary/40 hover:text-foreground",
      )}
    >
      {label}
    </button>
  );
}

function EbookGrid({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-6 lg:grid-cols-4">{children}</div>
  );
}

function CoverArea({ book, locked }: { book: Ebook; locked: boolean }) {
  return (
    <div className="relative aspect-[3/4] w-full overflow-hidden bg-secondary/60">
      {book.cover ? (
        <img
          src={book.cover}
          alt={`Couverture de ${book.title}`}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
        />
      ) : (
        <div className="relative flex h-full w-full items-center justify-center">
          <div
            aria-hidden
            className="absolute inset-0 opacity-70"
            style={{
              background:
                "radial-gradient(120% 80% at 50% 20%, color-mix(in oklab, var(--primary) 22%, transparent), transparent 60%)",
            }}
          />
          <BookOpen
            className="relative size-14 text-foreground/60 transition-transform duration-500 group-hover:scale-105"
            strokeWidth={1.25}
          />
        </div>
      )}
      {locked && (
        <span className="absolute right-3 top-3 inline-flex items-center gap-1.5 rounded-full border border-glass-border bg-background/70 px-2.5 py-1 text-[11px] text-muted-foreground backdrop-blur">
          <Lock className="size-3" strokeWidth={2} aria-hidden />
          Verrouillé
        </span>
      )}
    </div>
  );
}

function LockedCard({
  book,
  onClick,
  ctaLabel,
}: {
  book: Ebook;
  onClick: () => void;
  ctaLabel?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "group relative flex h-full w-full flex-col overflow-hidden rounded-2xl border border-glass-border bg-card text-left transition-all duration-300",
        "hover:-translate-y-1 hover:border-primary/50 hover:shadow-[0_18px_50px_-28px_color-mix(in_oklab,var(--primary)_55%,transparent)]",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
      )}
    >
      <CoverArea book={book} locked />
      <div className="flex flex-1 flex-col gap-3 p-5">
        <span className="inline-flex w-fit rounded-full border border-glass-border bg-background/60 px-2.5 py-1 text-[11px] text-muted-foreground">
          {book.category}
        </span>
        <h3 className="text-base font-semibold text-foreground">{book.title}</h3>
        <p className="line-clamp-2 text-xs text-muted-foreground">{book.description}</p>
        <div className="mt-auto flex items-center justify-between pt-2 text-xs text-muted-foreground">
          <span>{book.pages} pages</span>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
            {ctaLabel ?? "Voir"}
          </span>
        </div>
      </div>
    </button>
  );
}

function UnlockedCard({ book }: { book: Ebook }) {
  const progress = getEbookProgress(book.id);
  const page = progress?.page ?? 1;
  const total = progress?.total ?? book.pages;
  const percent = total ? Math.round((page / total) * 100) : 0;

  return (
    <Link
      to="/ebooks/$ebookId"
      params={{ ebookId: book.id }}
      className={cn(
        "group relative flex h-full w-full flex-col overflow-hidden rounded-2xl border border-glass-border bg-card text-left transition-all duration-300",
        "hover:-translate-y-1 hover:border-primary/50 hover:shadow-[0_18px_50px_-28px_color-mix(in_oklab,var(--primary)_55%,transparent)]",
      )}
    >
      <CoverArea book={book} locked={false} />
      <div className="flex flex-1 flex-col gap-3 p-5">
        <span className="inline-flex w-fit rounded-full border border-glass-border bg-background/60 px-2.5 py-1 text-[11px] text-muted-foreground">
          {book.category}
        </span>
        <h3 className="text-base font-semibold text-foreground">{book.title}</h3>
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <span>
            Page {page} / {total}
          </span>
          <span className="tabular-nums text-primary">{percent}%</span>
        </div>
        <div
          className="h-px w-full overflow-hidden rounded-full bg-glass-border"
          aria-hidden
        >
          <div
            className="h-full bg-primary transition-all duration-500"
            style={{ width: `${percent}%` }}
          />
        </div>
        <span
          className="mt-1 inline-flex h-9 items-center justify-center rounded-full bg-primary px-4 text-sm font-medium text-primary-foreground transition-transform hover:scale-[1.02]"
        >
          Lire
        </span>
      </div>
    </Link>
  );
}

function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center gap-2 rounded-2xl border border-glass-border bg-card/60 px-6 py-20 text-center backdrop-blur-sm">
      <h3 className="text-lg font-semibold text-foreground">Aucun e-book disponible</h3>
      <p className="text-sm text-muted-foreground">
        Les e-books seront ajoutés prochainement.
      </p>
    </div>
  );
}

function ModalShell({
  onClose,
  children,
}: {
  onClose: () => void;
  children: React.ReactNode;
}) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);
  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center px-4"
      role="dialog"
      aria-modal="true"
    >
      <div
        className="absolute inset-0 bg-background/70 backdrop-blur-sm"
        onClick={onClose}
        aria-hidden
      />
      <div className="relative w-full max-w-md overflow-hidden rounded-2xl border border-glass-border bg-card p-6 shadow-[0_24px_60px_-20px_rgb(0_0_0/0.55)] animate-in fade-in zoom-in-95 duration-200">
        <button
          type="button"
          onClick={onClose}
          aria-label="Fermer"
          className="absolute right-3 top-3 inline-flex size-8 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-primary/10 hover:text-primary"
        >
          <X className="size-4" />
        </button>
        {children}
      </div>
    </div>
  );
}

function LockedVisitorModal({ onClose }: { onClose: () => void }) {
  return (
    <ModalShell onClose={onClose}>
      <div className="mb-4 inline-flex size-11 items-center justify-center rounded-full bg-primary/10 text-primary">
        <Lock className="size-5" />
      </div>
      <h2 className="text-lg font-semibold text-foreground">Cet e-book est verrouillé</h2>
      <p className="mt-2 text-sm text-muted-foreground">
        Connectez-vous pour consulter vos accès ou acheter cet e-book.
      </p>
      <div className="mt-6 flex flex-col gap-2 sm:flex-row">
        <Link
          to="/connexion"
          onClick={onClose}
          className="inline-flex h-10 flex-1 items-center justify-center rounded-full bg-primary text-sm font-medium text-primary-foreground transition-transform hover:scale-[1.02]"
        >
          Se connecter
        </Link>
        <Link
          to="/inscription"
          onClick={onClose}
          className="inline-flex h-10 flex-1 items-center justify-center rounded-full border border-glass-border bg-background/60 text-sm font-medium text-foreground transition-colors hover:border-primary/50 hover:text-primary"
        >
          S'inscrire
        </Link>
      </div>
    </ModalShell>
  );
}

function PurchaseModal({ onClose }: { onClose: () => void }) {
  return (
    <ModalShell onClose={onClose}>
      <div className="mb-4 inline-flex size-11 items-center justify-center rounded-full bg-primary/10 text-primary">
        <Lock className="size-5" />
      </div>
      <h2 className="text-lg font-semibold text-foreground">E-book verrouillé</h2>
      <p className="mt-2 text-sm text-muted-foreground">
        Vous n'avez pas encore accès à cet e-book.
      </p>
      <div className="mt-6">
        <a
          href={INSTAGRAM_DM_URL}
          target="_blank"
          rel="noreferrer"
          onClick={onClose}
          className="inline-flex h-10 w-full items-center justify-center rounded-full bg-primary text-sm font-medium text-primary-foreground transition-transform hover:scale-[1.02]"
        >
          Acheter
        </a>
      </div>
    </ModalShell>
  );
}