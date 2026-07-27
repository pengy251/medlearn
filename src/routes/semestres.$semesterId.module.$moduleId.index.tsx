import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Menu } from "lucide-react";

import { ModuleSidebar } from "@/components/module/ModuleSidebar";
import { ModuleProgress } from "@/components/module/ModuleProgress";
import { SubmoduleSection } from "@/components/module/SubmoduleSection";
import { ExamCard } from "@/components/exams/ExamCard";
import { NotFoundPanel, notFoundLinkCls } from "@/components/NotFoundPanel";
import { Reveal } from "@/components/Reveal";
import {
  useStudentExams,
  useStudentModule,
  useStudentSections,
  useStudentSemester,
} from "@/lib/student-content";

export const Route = createFileRoute("/semestres/$semesterId/module/$moduleId/")({
  head: ({ params }) => ({
    meta: [
      { title: `${params.moduleId} — MedLearn` },
      { name: "description", content: "Sous-modules et cours de ce module." },
      { property: "og:title", content: `${params.moduleId} — MedLearn` },
      { property: "og:description", content: "Explorez les cours de ce module." },
    ],
  }),
  component: ModulePage,
});

function ModulePage() {
  const { semesterId, moduleId } = Route.useParams();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [expandedCourseId, setExpandedCourseId] = useState<string | null>(null);
  // Bumped after a QCM reset so the counters recompute from localStorage.
  const [progressNonce, setProgressNonce] = useState(0);

  // ONE shared hierarchy for students and admins.
  const semester = useStudentSemester(semesterId);
  const module = useStudentModule(semesterId, moduleId);
  const sections = useStudentSections(semesterId, moduleId);
  const exams = useStudentExams(semesterId, moduleId);

  const semesterName = semester?.name ?? `Semestre ${semesterId.replace(/^s/i, "")}`;
  const moduleTitle = module?.title ?? moduleId;

  const totalCourses = sections.reduce((sum, s) => sum + s.courses.length, 0);
  const progress = useMemo(() => {
    const courses = sections.flatMap((s) => s.courses);
    if (courses.length === 0) return module?.progress ?? 0;
    return Math.round(courses.reduce((sum, c) => sum + c.progress, 0) / courses.length);
  }, [sections, module]);

  const onToggle = (id: string) =>
    setExpandedCourseId((prev) => (prev === id ? null : id));

  if (!module) {
    return (
      <NotFoundPanel
        typeLabel="Module"
        action={
          <Link
            to="/semestres/$semesterId"
            params={{ semesterId }}
            className={notFoundLinkCls}
          >
            Retour au semestre
          </Link>
        }
      />
    );
  }


  return (
    <main className="relative w-full px-4 pb-24 pt-28 sm:px-6 sm:pt-32 lg:px-8">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 mx-auto h-[320px] max-w-6xl opacity-40"
        style={{
          background:
            "radial-gradient(60% 60% at 50% 0%, color-mix(in oklab, var(--primary) 14%, transparent), transparent 70%)",
        }}
      />

      <div className="mx-auto flex w-full max-w-7xl gap-6 lg:gap-8">
        <ModuleSidebar
          semesterId={semesterId}
          activeModuleId={moduleId}
          open={drawerOpen}
          onClose={() => setDrawerOpen(false)}
        />

        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-3 lg:hidden">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="inline-flex items-center gap-2 rounded-full border border-glass-border bg-card px-3.5 py-2 text-sm text-foreground"
            >
              <Menu className="size-4" />
              Modules
            </button>
          </div>

          <nav
            aria-label="Fil d'Ariane"
            className="mt-4 text-xs text-muted-foreground lg:mt-0"
          >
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
              <li>
                <Link
                  to="/semestres/$semesterId"
                  params={{ semesterId }}
                  className="transition-colors hover:text-primary"
                >
                  {semesterName}
                </Link>
              </li>
              <li aria-hidden>›</li>
              <li className="text-foreground">{moduleTitle}</li>
            </ol>
          </nav>

          <header className="mt-6 max-w-3xl">
            <h1 className="text-3xl font-semibold text-foreground sm:text-4xl">
              {moduleTitle}
            </h1>
            <p className="mt-3 text-sm text-muted-foreground sm:text-base">
              Explorez les sous-modules et choisissez le cours que vous souhaitez étudier.
            </p>
            {totalCourses > 0 && (
              <p className="mt-2 text-xs text-muted-foreground">
                {totalCourses} cours · {sections.length} sous-modules
              </p>
            )}
          </header>

          <div className="mt-8">
            <ModuleProgress value={progress} />
          </div>

          {sections.length > 3 && (
            <nav
              aria-label="Navigation des sous-modules"
              className="mt-8 flex flex-wrap gap-2"
            >
              {sections.map(({ submodule }) => (
                <a
                  key={submodule.id}
                  href={`#sub-${submodule.id}`}
                  className="rounded-full border border-glass-border bg-card/60 px-3 py-1.5 text-xs text-muted-foreground transition-colors hover:border-primary/40 hover:text-primary"
                >
                  {submodule.title}
                </a>
              ))}
            </nav>
          )}

          <div className="mt-12 flex flex-col gap-16 sm:gap-20">
            {sections.length === 0 ? (
              <div className="mx-auto max-w-lg rounded-2xl border border-glass-border bg-card/60 p-10 text-center">
                <h2 className="text-lg font-semibold text-foreground">
                  Aucun sous-module disponible
                </h2>
                <p className="mt-3 text-sm text-muted-foreground">
                  Les contenus seront ajoutés prochainement.
                </p>
              </div>
            ) : (
              sections.map(({ submodule, courses }, i) => (
                <Reveal key={`${submodule.id}-${progressNonce}`} delay={i * 80}>
                  <SubmoduleSection
                    submodule={submodule}
                    courses={courses}
                    semesterId={semesterId}
                    moduleId={moduleId}
                    expandedId={expandedCourseId}
                    onToggle={onToggle}
                    onQcmReset={() => setProgressNonce((n) => n + 1)}
                  />
                </Reveal>
              ))
            )}
          </div>

          {exams.length > 0 && (
            <section className="mt-16 sm:mt-20">
              <header className="max-w-3xl">
                <h2 className="text-2xl font-semibold text-foreground sm:text-3xl">
                  Examens complets
                </h2>
                <p className="mt-3 text-sm text-muted-foreground sm:text-base">
                  Entraînez-vous sur une session complète regroupant les cours de ce module.
                </p>
              </header>
              <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-6 lg:grid-cols-4">
                {exams.map((e, i) => (
                  <Reveal key={e.id} delay={i * 70}>
                    <ExamCard exam={e} semesterId={semesterId} />
                  </Reveal>
                ))}
              </div>
            </section>
          )}
        </div>
      </div>
    </main>
  );
}