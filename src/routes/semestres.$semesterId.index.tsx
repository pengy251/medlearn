import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo } from "react";
import { Sparkles } from "lucide-react";

import { HeartbeatProgress } from "@/components/semesters/HeartbeatProgress";
import { ModuleCard } from "@/components/semesters/ModuleCard";
import { NotFoundPanel, notFoundLinkCls } from "@/components/NotFoundPanel";
import { Reveal } from "@/components/Reveal";
import { getSemesterProgress, type Module } from "@/lib/modules";
import { useStudentModules, useStudentSemester } from "@/lib/student-content";

export const Route = createFileRoute("/semestres/$semesterId/")({
  head: ({ params }) => ({
    meta: [
      { title: `Semestre ${params.semesterId.replace(/^s/i, "")} — MedLearn` },
      {
        name: "description",
        content: "Explorez les modules de ce semestre et suivez votre progression.",
      },
      {
        property: "og:title",
        content: `Semestre ${params.semesterId.replace(/^s/i, "")} — MedLearn`,
      },
      { property: "og:description", content: "Modules et progression de ce semestre." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: SemesterDetailPage,
});

function SemesterDetailPage() {
  const { semesterId } = Route.useParams();
  // Shared hierarchy repository — resolves by stable id OR slug.
  const semester = useStudentSemester(semesterId);
  const modules = useStudentModules(semesterId);

  const progress = useMemo(() => getSemesterProgress(modules), [modules]);
  const completed = progress >= 100;
  const name = semester?.name ?? `Semestre ${semesterId.replace(/^s/i, "")}`;

  if (!semester) {
    return (
      <NotFoundPanel
        typeLabel="Semestre"
        action={
          <Link to="/semestres" className={notFoundLinkCls}>
            Retour aux semestres
          </Link>
        }
      />
    );
  }



  return (
    <main className="relative w-full px-5 pb-24 pt-32 sm:px-8 sm:pt-36">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 mx-auto h-[360px] max-w-5xl opacity-50"
        style={{
          background:
            "radial-gradient(60% 60% at 50% 0%, color-mix(in oklab, var(--primary) 15%, transparent), transparent 70%)",
        }}
      />

      <div className="mx-auto w-full max-w-6xl">
        <nav aria-label="Fil d'Ariane" className="text-xs text-muted-foreground">
          <ol className="flex flex-wrap items-center gap-1.5">
            <li>
              <Link to="/dashboard" className="transition-colors hover:text-primary">
                Dashboard
              </Link>
            </li>
            <li aria-hidden>›</li>
            <li>
              <Link to="/semestres" className="transition-colors hover:text-primary">
                Semestres
              </Link>
            </li>
            <li aria-hidden>›</li>
            <li className="text-foreground">{name}</li>
          </ol>
        </nav>

        <header className="mt-8 max-w-3xl">
          <h1 className="text-3xl font-semibold text-foreground sm:text-4xl">{name}</h1>
          <p className="mt-4 text-sm text-muted-foreground sm:text-base">
            Explorez les modules disponibles de ce semestre.
          </p>
        </header>

        <section
          className={
            "mt-10 rounded-2xl border border-glass-border bg-card/60 p-6 backdrop-blur-sm sm:p-7 " +
            (completed
              ? "shadow-[0_0_0_1px_color-mix(in_oklab,var(--primary)_25%,transparent),0_20px_60px_-30px_color-mix(in_oklab,var(--primary)_45%,transparent)]"
              : "")
          }
        >
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-xs uppercase tracking-wide text-muted-foreground">
                Progression du semestre
              </p>
              <p className="mt-1 text-lg font-medium text-foreground">{progress} % terminé</p>
            </div>
            {completed && (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/40 bg-primary/10 px-3 py-1.5 text-xs text-primary">
                <Sparkles className="size-3.5" strokeWidth={2} aria-hidden />
                Semestre maîtrisé
              </span>
            )}
          </div>
          <div className="mt-5">
            <HeartbeatProgress value={progress} />
          </div>
        </section>

        <section className="mt-14 sm:mt-16">
          {modules.length === 0 ? (
            <div className="mx-auto max-w-lg rounded-2xl border border-glass-border bg-card/60 p-10 text-center">
              <h2 className="text-lg font-semibold text-foreground">Aucun module disponible</h2>
              <p className="mt-3 text-sm text-muted-foreground">
                Les contenus de ce semestre seront bientôt ajoutés.
              </p>
            </div>
          ) : (
            <ModulesGrid modules={modules} />
          )}
        </section>
      </div>
    </main>
  );
}

function ModulesGrid({ modules }: { modules: Module[] }) {
  const count = modules.length;
  const fullRows = Math.floor(count / 4);
  const remainder = count % 4;
  const firstRow = modules.slice(0, fullRows * 4);
  const lastRow = modules.slice(fullRows * 4);

  return (
    <div className="flex flex-col gap-5 sm:gap-6">
      {firstRow.length > 0 && (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-6 lg:grid-cols-4">
          {firstRow.map((m, i) => (
            <Reveal key={m.id} delay={i * 70}>
              <ModuleCard module={m} />
            </Reveal>
          ))}
        </div>
      )}
      {lastRow.length > 0 && (
        <div
          className={
            remainder === 0
              ? "grid grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-6 lg:grid-cols-4"
              : remainder === 1
                ? "grid grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-6 lg:mx-auto lg:grid-cols-1 lg:max-w-[19rem]"
                : remainder === 2
                  ? "grid grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-6 lg:mx-auto lg:grid-cols-2 lg:max-w-[40rem]"
                  : "grid grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-6 lg:mx-auto lg:grid-cols-3 lg:max-w-[61rem]"
          }
        >
          {lastRow.map((m, i) => (
            <Reveal key={m.id} delay={(firstRow.length + i) * 70}>
              <ModuleCard module={m} />
            </Reveal>
          ))}
        </div>
      )}
    </div>
  );
}