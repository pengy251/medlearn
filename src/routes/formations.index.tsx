import { createFileRoute, Link } from "@tanstack/react-router";
import { BookOpen, FileText, Lock, PlayCircle, Search, X } from "lucide-react";
import { useEffect, useMemo, useState } from "react";

import { Reveal } from "@/components/Reveal";
import { useAuthUser } from "@/lib/auth-state";
import {
  FORMATIONS,
  getFormationProgressPercent,
  getItemCounts,
  type Formation,
} from "@/lib/formations";
import { INSTAGRAM_DM_URL } from "@/lib/navigation";
import { cn } from "@/lib/utils";
import { filterVisible } from "@/lib/admin-lifecycle";

export const Route = createFileRoute("/formations/")({
  head: () => ({
    meta: [
      { title: "Formations — MedLearn" },
      { name: "description", content: "Des parcours guidés pour approfondir chaque matière." },
      { property: "og:title", content: "Formations — MedLearn" },
      { property: "og:description", content: "Des parcours structurés, matière par matière." },
    ],
  }),
  component: FormationsLibraryPage,
});

function FormationsLibraryPage() {
  const { isAuthenticated } = useAuthUser();
  const [query, setQuery] = useState("");
  const [lockedModal, setLockedModal] = useState<Formation | null>(null);
  const [purchaseModal, setPurchaseModal] = useState<Formation | null>(null);
  const [tick, setTick] = useState(0);
  useEffect(() => setTick((v) => v + 1), []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const visible = filterVisible("formation", FORMATIONS);
    if (!q) return visible;
    return visible.filter(
      (f) => f.title.toLowerCase().includes(q) || f.description.toLowerCase().includes(q),
    );
  }, [query]);

  const unlocked = isAuthenticated
    ? filtered.filter((f) => f.accessState === "unlocked")
    : [];
  const locked = isAuthenticated
    ? filtered.filter((f) => f.accessState === "locked")
    : filtered;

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
          Académie
        </span>
        <h1 className="mt-6 text-3xl font-semibold text-foreground sm:text-4xl">Formations</h1>
        <p className="mx-auto mt-5 max-w-xl text-sm text-muted-foreground sm:text-base">
          Des parcours guidés, pensés pour approfondir chaque matière à votre rythme.
        </p>
      </header>

      <div className="mx-auto w-full max-w-6xl">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Rechercher une formation..."
            className="h-11 w-full rounded-full border border-glass-border bg-card pl-9 pr-4 text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground focus:border-primary/60"
          />
        </div>

        <div className="mt-10 flex flex-col gap-14">
          {empty && <EmptyState />}
          {isAuthenticated ? (
            <>
              {unlocked.length > 0 && (
                <section>
                  <SectionHeader
                    title="Mes formations"
                    subtitle="Reprenez là où vous vous êtes arrêté."
                  />
                  <FormationGrid>
                    {unlocked.map((f, i) => (
                      <Reveal key={f.id + tick} delay={i * 60}>
                        <UnlockedCard formation={f} />
                      </Reveal>
                    ))}
                  </FormationGrid>
                </section>
              )}
              {locked.length > 0 && (
                <section>
                  <SectionHeader
                    title="Autres formations"
                    subtitle="Débloquez de nouveaux parcours pour élargir votre expertise."
                  />
                  <FormationGrid>
                    {locked.map((f, i) => (
                      <Reveal key={f.id} delay={i * 60}>
                        <LockedCard
                          formation={f}
                          onClick={() => setPurchaseModal(f)}
                          ctaLabel="Acheter"
                        />
                      </Reveal>
                    ))}
                  </FormationGrid>
                </section>
              )}
            </>
          ) : (
            <FormationGrid>
              {filtered.map((f, i) => (
                <Reveal key={f.id} delay={i * 60}>
                  <LockedCard
                    formation={f}
                    onClick={() => setLockedModal(f)}
                    ctaLabel="Voir la formation"
                  />
                </Reveal>
              ))}
            </FormationGrid>
          )}
        </div>
      </div>

      {lockedModal && <VisitorLockedModal onClose={() => setLockedModal(null)} />}
      {purchaseModal && <PurchaseModal onClose={() => setPurchaseModal(null)} />}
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

function FormationGrid({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-6 lg:grid-cols-4">{children}</div>
  );
}

function CoverArea({ formation, locked }: { formation: Formation; locked: boolean }) {
  return (
    <div className="relative aspect-[4/3] w-full overflow-hidden bg-secondary/60">
      {formation.cover ? (
        <img
          src={formation.cover}
          alt={`Couverture de ${formation.title}`}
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
          <Lock className="size-3" aria-hidden />
          Verrouillé
        </span>
      )}
    </div>
  );
}

function CardMeta({ formation }: { formation: Formation }) {
  const { videos, pdfs } = getItemCounts(formation.id);
  return (
    <div className="flex items-center gap-3 text-xs text-muted-foreground">
      <span className="inline-flex items-center gap-1">
        <PlayCircle className="size-3.5" /> {videos} vidéos
      </span>
      <span className="inline-flex items-center gap-1">
        <FileText className="size-3.5" /> {pdfs} PDF
      </span>
    </div>
  );
}

function LockedCard({
  formation,
  onClick,
  ctaLabel,
}: {
  formation: Formation;
  onClick: () => void;
  ctaLabel: string;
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
      <CoverArea formation={formation} locked />
      <div className="flex flex-1 flex-col gap-3 p-5">
        <h3 className="text-base font-semibold text-foreground">{formation.title}</h3>
        <p className="line-clamp-2 text-xs text-muted-foreground">{formation.description}</p>
        <CardMeta formation={formation} />
        <span className="mt-auto inline-flex h-9 w-fit items-center justify-center gap-1.5 rounded-full bg-primary/10 px-4 text-xs font-medium text-primary">
          <Lock className="size-3.5" /> {ctaLabel}
        </span>
      </div>
    </button>
  );
}

function UnlockedCard({ formation }: { formation: Formation }) {
  const percent = getFormationProgressPercent(formation.id);
  return (
    <Link
      to="/formations/$formationId"
      params={{ formationId: formation.id }}
      className={cn(
        "group relative flex h-full w-full flex-col overflow-hidden rounded-2xl border border-glass-border bg-card text-left transition-all duration-300",
        "hover:-translate-y-1 hover:border-primary/50 hover:shadow-[0_18px_50px_-28px_color-mix(in_oklab,var(--primary)_55%,transparent)]",
      )}
    >
      <CoverArea formation={formation} locked={false} />
      <div className="flex flex-1 flex-col gap-3 p-5">
        <h3 className="text-base font-semibold text-foreground">{formation.title}</h3>
        <p className="line-clamp-2 text-xs text-muted-foreground">{formation.description}</p>
        <CardMeta formation={formation} />
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <span>Progression</span>
          <span className="tabular-nums text-primary">{percent}%</span>
        </div>
        <div className="h-px w-full overflow-hidden rounded-full bg-glass-border" aria-hidden>
          <div
            className="h-full bg-primary transition-all duration-500"
            style={{ width: `${percent}%` }}
          />
        </div>
        <span className="mt-auto inline-flex h-9 items-center justify-center rounded-full bg-primary px-4 text-sm font-medium text-primary-foreground transition-transform hover:scale-[1.02]">
          Continuer
        </span>
      </div>
    </Link>
  );
}

function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center gap-2 rounded-2xl border border-glass-border bg-card/60 px-6 py-20 text-center backdrop-blur-sm">
      <h3 className="text-lg font-semibold text-foreground">Aucune formation disponible.</h3>
      <p className="text-sm text-muted-foreground">
        Les formations seront ajoutées prochainement.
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
    <div className="fixed inset-0 z-[100] flex items-center justify-center px-4" role="dialog" aria-modal="true">
      <div className="absolute inset-0 bg-background/70 backdrop-blur-sm" onClick={onClose} aria-hidden />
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

function VisitorLockedModal({ onClose }: { onClose: () => void }) {
  return (
    <ModalShell onClose={onClose}>
      <div className="mb-4 inline-flex size-11 items-center justify-center rounded-full bg-primary/10 text-primary">
        <Lock className="size-5" />
      </div>
      <h2 className="text-lg font-semibold text-foreground">Formation verrouillée</h2>
      <p className="mt-2 text-sm text-muted-foreground">
        Connectez-vous pour consulter vos accès ou acheter cette formation.
      </p>
      <div className="mt-6 flex flex-col gap-2 sm:flex-row">
        <Link
          to="/connexion"
          className="inline-flex h-10 flex-1 items-center justify-center rounded-full bg-primary px-4 text-sm font-medium text-primary-foreground transition-transform hover:scale-[1.02]"
        >
          Se connecter
        </Link>
        <Link
          to="/inscription"
          className="inline-flex h-10 flex-1 items-center justify-center rounded-full border border-glass-border bg-card px-4 text-sm font-medium text-foreground transition-colors hover:border-primary/50 hover:text-primary"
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
      <h2 className="text-lg font-semibold text-foreground">Formation verrouillée</h2>
      <p className="mt-2 text-sm text-muted-foreground">
        Vous n'avez pas encore accès à cette formation.
      </p>
      <a
        href={INSTAGRAM_DM_URL}
        target="_blank"
        rel="noreferrer"
        onClick={onClose}
        className="mt-6 inline-flex h-10 w-full items-center justify-center rounded-full bg-primary px-4 text-sm font-medium text-primary-foreground transition-transform hover:scale-[1.02]"
      >
        Acheter
      </a>
    </ModalShell>
  );
}