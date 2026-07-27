import { createFileRoute } from "@tanstack/react-router";
import { Link } from "@tanstack/react-router";
import { Menu } from "lucide-react";
import { useState } from "react";

import { CourseSidebar } from "@/components/course/CourseSidebar";
import { FlashcardViewer } from "@/components/course/FlashcardViewer";
import { getFlashcardsForCourse } from "@/lib/flashcards";
import {
  findStudentCourseInModule,
  useStudentModule,
  useStudentSemester,
} from "@/lib/student-content";

export const Route = createFileRoute(
  "/semestres/$semesterId/module/$moduleId/course/$courseId/flashcards",
)({
  head: ({ params }) => ({
    meta: [{ title: `Flashcards — ${params.courseId} — MedLearn` }],
  }),
  component: FlashcardsRoute,
});

function FlashcardsRoute() {
  const { semesterId, moduleId, courseId } = Route.useParams();
  const [drawerOpen, setDrawerOpen] = useState(false);

  // ONE shared hierarchy: the course must be published in this module.
  const course = findStudentCourseInModule(semesterId, moduleId, courseId);
  const courseTitle = course?.title ?? courseId;
  const semester = useStudentSemester(semesterId);
  const semesterName = semester?.name ?? `Semestre ${semesterId.replace(/^s/i, "")}`;
  const module = useStudentModule(semesterId, moduleId);
  const moduleTitle = module?.title ?? moduleId;
  const cards = getFlashcardsForCourse(courseId);

  return (
    <main className="relative w-full px-4 pb-20 pt-28 sm:px-6 sm:pt-32 lg:px-8">
      <div className="mx-auto flex w-full max-w-7xl gap-6 lg:gap-8">
        <CourseSidebar
          active="flashcards"
          courseTitle={courseTitle}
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
              Contenu du cours
            </button>
          </div>

          <nav aria-label="Fil d'Ariane" className="mt-4 text-xs text-muted-foreground lg:mt-0">
            <ol className="flex flex-wrap items-center gap-1.5">
              <li>
                <Link to="/dashboard" className="transition-colors hover:text-primary">Dashboard</Link>
              </li>
              <li aria-hidden>›</li>
              <li>
                <Link to="/semestres" className="transition-colors hover:text-primary">Semestres</Link>
              </li>
              <li aria-hidden>›</li>
              <li>
                <Link to="/semestres/$semesterId" params={{ semesterId }} className="transition-colors hover:text-primary">
                  {semesterName}
                </Link>
              </li>
              <li aria-hidden>›</li>
              <li>
                <Link to="/semestres/$semesterId/module/$moduleId" params={{ semesterId, moduleId }} className="transition-colors hover:text-primary">
                  {moduleTitle}
                </Link>
              </li>
              <li aria-hidden>›</li>
              <li className="text-foreground">{courseTitle}</li>
              <li aria-hidden>›</li>
              <li className="text-foreground">Flashcards</li>
            </ol>
          </nav>

          <header className="mt-6 max-w-3xl">
            <span className="glass-panel inline-block rounded-full px-4 py-1.5 text-xs text-muted-foreground">
              {courseTitle}
            </span>
            <h1 className="mt-4 text-3xl font-semibold text-foreground sm:text-4xl">Flashcards</h1>
            <p className="mt-3 text-sm text-muted-foreground sm:text-base">
              Révisez le cours une carte à la fois.
            </p>
          </header>

          <section className="mt-10">
            {cards.length === 0 ? (
              <div className="flex flex-col items-center justify-center gap-2 rounded-2xl border border-glass-border bg-card/60 px-6 py-20 text-center backdrop-blur-sm">
                <h3 className="text-lg font-semibold text-foreground">Aucune flashcard disponible</h3>
                <p className="text-sm text-muted-foreground">
                  Les flashcards de ce cours seront ajoutées prochainement.
                </p>
              </div>
            ) : (
              <FlashcardViewer courseId={courseId} cards={cards} />
            )}
          </section>
        </div>
      </div>
    </main>
  );
}