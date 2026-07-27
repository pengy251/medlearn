import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";

import { Reveal } from "@/components/Reveal";
import { SemesterCard } from "@/components/semesters/SemesterCard";
import { UnlockedSemesterCard } from "@/components/semesters/UnlockedSemesterCard";
import { SemesterGrid } from "@/components/semesters/SemesterGrid";
import { LockedSemesterModal } from "@/components/semesters/LockedSemesterModal";
import { isUnlocked, type Semester } from "@/lib/semesters";
import { useStudentSemesters } from "@/lib/student-content";
import { useAuthUser } from "@/lib/auth-state";

export const Route = createFileRoute("/semestres/")({
  head: () => ({
    meta: [
      { title: "Semestres — MedLearn" },
      {
        name: "description",
        content: "Vos cours et supports de médecine organisés semestre par semestre.",
      },
      { property: "og:title", content: "Semestres — MedLearn" },
      { property: "og:description", content: "Les ressources de chaque semestre, bien rangées." },
    ],
  }),
  component: SemestresPage,
});

function SemestresPage() {
  const [selected, setSelected] = useState<Semester | null>(null);
  const { isAuthenticated } = useAuthUser();

  // ONE shared hierarchy: seeded + admin-created semesters, tombstones applied.
  const repoSemesters = useStudentSemesters();

  const semesters = useMemo(
    () =>
      isAuthenticated
        ? repoSemesters
        : repoSemesters.map((s) => ({ ...s, accessState: "visitor_locked" as const })),
    [isAuthenticated, repoSemesters],
  );
  const unlocked = useMemo(
    () => semesters.filter(isUnlocked).sort((a, b) => a.order - b.order),
    [semesters],
  );
  const locked = useMemo(
    () => semesters.filter((s) => !isUnlocked(s)).sort((a, b) => a.order - b.order),
    [semesters],
  );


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

      <header className="mx-auto mb-14 max-w-3xl text-center sm:mb-16">
        <span className="glass-panel inline-flex rounded-full px-4 py-1.5 text-xs text-muted-foreground">
          Parcours médical
        </span>
        <h1 className="mt-6 text-3xl font-semibold text-foreground sm:text-4xl">
          Explorez les 10 semestres de médecine
        </h1>
        <p className="mx-auto mt-5 max-w-xl text-sm text-muted-foreground sm:text-base">
          Découvrez les contenus disponibles pour chaque semestre. Connectez-vous pour consulter
          vos accès.
        </p>
      </header>

      {isAuthenticated ? (
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-14 sm:gap-16">
          {unlocked.length > 0 && (
            <section>
              <div className="mb-8 max-w-2xl">
                <h2 className="text-xl font-semibold text-foreground sm:text-2xl">
                  Vos semestres
                </h2>
                <p className="mt-2 text-sm text-muted-foreground">
                  Reprenez vos révisions là où vous vous êtes arrêté.
                </p>
              </div>
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-6 lg:grid-cols-4">
                {unlocked.map((s, i) => (
                  <Reveal key={s.id} delay={i * 80}>
                    <UnlockedSemesterCard semester={s} />
                  </Reveal>
                ))}
              </div>
            </section>
          )}

          {locked.length > 0 && (
            <section>
              <div className="mb-8 max-w-2xl">
                <h2 className="text-xl font-semibold text-foreground sm:text-2xl">
                  Autres semestres
                </h2>
                <p className="mt-2 text-sm text-muted-foreground">
                  Débloquez les semestres restants pour accéder à leurs contenus.
                </p>
              </div>
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-6 lg:grid-cols-4">
                {locked.map((s, i) => (
                  <Reveal key={s.id} delay={i * 60}>
                    <SemesterCard semester={s} onOpen={setSelected} />
                  </Reveal>
                ))}
              </div>
            </section>
          )}
        </div>
      ) : (
        <SemesterGrid semesters={semesters} onOpen={setSelected} />
      )}

      <LockedSemesterModal
        semester={selected}
        authenticated={isAuthenticated}
        onClose={() => setSelected(null)}
      />
    </main>
  );
}
