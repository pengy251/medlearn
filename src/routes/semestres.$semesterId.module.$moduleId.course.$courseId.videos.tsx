import { createFileRoute, Link } from "@tanstack/react-router";
import { Menu, StickyNote, X } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { CourseSidebar } from "@/components/course/CourseSidebar";
import { VideoPlayer } from "@/components/course/VideoPlayer";
import { VideoPlaylist } from "@/components/course/VideoPlaylist";
import {
  formatDurationHuman,
  getChaptersForCourse,
  getCurrentVideoId,
  getVideoNote,
  getVideoPosition,
  getVideosForCourse,
  getWatchedIds,
  markWatched,
  saveVideoNote,
  saveVideoPosition,
  setCurrentVideoId,
} from "@/lib/videos";
import {
  findStudentCourseInModule,
  useStudentModule,
  useStudentSemester,
} from "@/lib/student-content";

export const Route = createFileRoute(
  "/semestres/$semesterId/module/$moduleId/course/$courseId/videos",
)({
  head: ({ params }) => ({
    meta: [{ title: `Vidéos — ${params.courseId} — MedLearn` }],
  }),
  component: VideosRoute,
});

function VideosRoute() {
  const { semesterId, moduleId, courseId } = Route.useParams();
  const [drawerOpen, setDrawerOpen] = useState(false);

  // ONE shared hierarchy: the course must be published in this module.
  const course = findStudentCourseInModule(semesterId, moduleId, courseId);
  const courseTitle = course?.title ?? courseId;
  const semester = useStudentSemester(semesterId);
  const semesterName = semester?.name ?? `Semestre ${semesterId.replace(/^s/i, "")}`;
  const module = useStudentModule(semesterId, moduleId);
  const moduleTitle = module?.title ?? moduleId;

  const videos = useMemo(() => getVideosForCourse(courseId), [courseId]);
  const chapters = useMemo(() => getChaptersForCourse(courseId), [courseId]);

  const [currentId, setCurrentId] = useState<string>(videos[0]?.id ?? "");
  const [watchedIds, setWatchedIds] = useState<string[]>([]);
  const [initialPosition, setInitialPosition] = useState(0);
  const [nextOverlay, setNextOverlay] = useState<{ id: string; countdown: number } | null>(null);
  const [notesOpen, setNotesOpen] = useState(false);
  const [note, setNote] = useState("");
  const notesTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const positionTimer = useRef<number>(0);

  // Restore state on mount / course change
  useEffect(() => {
    if (videos.length === 0) return;
    const saved = getCurrentVideoId(courseId);
    const id = saved && videos.some((v) => v.id === saved) ? saved : videos[0].id;
    setCurrentId(id);
    setWatchedIds(getWatchedIds(courseId));
    setInitialPosition(getVideoPosition(id));
    setNote(getVideoNote(id));
  }, [courseId, videos]);

  const current = videos.find((v) => v.id === currentId) ?? videos[0];

  const handleSelect = useCallback(
    (id: string) => {
      if (id === currentId) return;
      setCurrentId(id);
      setCurrentVideoId(courseId, id);
      setInitialPosition(getVideoPosition(id));
      setNote(getVideoNote(id));
      setNextOverlay(null);
    },
    [courseId, currentId],
  );

  const handleProgress = useCallback(
    (cur: number, dur: number) => {
      if (!current) return;
      const now = Date.now();
      if (now - positionTimer.current > 2500) {
        positionTimer.current = now;
        saveVideoPosition(current.id, cur);
      }
      if (dur > 0 && cur / dur >= 0.9 && !watchedIds.includes(current.id)) {
        markWatched(courseId, current.id);
        setWatchedIds((w) => (w.includes(current.id) ? w : [...w, current.id]));
      }
    },
    [courseId, current, watchedIds],
  );

  const handleEnded = useCallback(() => {
    if (!current) return;
    if (!watchedIds.includes(current.id)) {
      markWatched(courseId, current.id);
      setWatchedIds((w) => (w.includes(current.id) ? w : [...w, current.id]));
    }
    const idx = videos.findIndex((v) => v.id === current.id);
    const next = videos[idx + 1];
    if (next) setNextOverlay({ id: next.id, countdown: 5 });
  }, [courseId, current, videos, watchedIds]);

  // Countdown for next video overlay
  useEffect(() => {
    if (!nextOverlay) return;
    if (nextOverlay.countdown <= 0) {
      handleSelect(nextOverlay.id);
      return;
    }
    const t = setTimeout(
      () => setNextOverlay((o) => (o ? { ...o, countdown: o.countdown - 1 } : o)),
      1000,
    );
    return () => clearTimeout(t);
  }, [nextOverlay, handleSelect]);

  // Autosave notes
  useEffect(() => {
    if (!current) return;
    if (notesTimer.current) clearTimeout(notesTimer.current);
    notesTimer.current = setTimeout(() => saveVideoNote(current.id, note), 400);
    return () => {
      if (notesTimer.current) clearTimeout(notesTimer.current);
    };
  }, [note, current]);

  const nextVideo = nextOverlay ? videos.find((v) => v.id === nextOverlay.id) : null;

  return (
    <main className="relative w-full px-4 pb-20 pt-28 sm:px-6 sm:pt-32 lg:px-8">
      <div className="mx-auto flex w-full max-w-7xl gap-6 lg:gap-8">
        <CourseSidebar
          active="videos"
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
              <li><Link to="/dashboard" className="transition-colors hover:text-primary">Dashboard</Link></li>
              <li aria-hidden>›</li>
              <li><Link to="/semestres" className="transition-colors hover:text-primary">Semestres</Link></li>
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
              <li className="text-foreground">Vidéos</li>
            </ol>
          </nav>

          <header className="mt-6 max-w-3xl">
            <span className="glass-panel inline-block rounded-full px-4 py-1.5 text-xs text-muted-foreground">
              {courseTitle}
            </span>
            <h1 className="mt-4 text-3xl font-semibold text-foreground sm:text-4xl">Vidéos</h1>
            <p className="mt-3 text-sm text-muted-foreground sm:text-base">
              Regardez les vidéos du cours et avancez à votre rythme.
            </p>
            {videos.length > 0 && (
              <p className="mt-2 text-xs text-muted-foreground">
                {watchedIds.length} vidéos sur {videos.length} regardées
              </p>
            )}
          </header>

          {videos.length === 0 ? (
            <section className="mt-10">
              <div className="flex flex-col items-center justify-center gap-2 rounded-2xl border border-glass-border bg-card/60 px-6 py-20 text-center backdrop-blur-sm">
                <h3 className="text-lg font-semibold text-foreground">Aucune vidéo disponible</h3>
                <p className="text-sm text-muted-foreground">
                  Les vidéos de ce cours seront ajoutées prochainement.
                </p>
              </div>
            </section>
          ) : (
            <section className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px] xl:grid-cols-[minmax(0,1fr)_360px]">
              <div className="min-w-0">
                <div className="relative">
                  {current && (
                    <VideoPlayer
                      key={current.id}
                      src={current.videoUrl}
                      initialPosition={initialPosition}
                      onProgress={handleProgress}
                      onEnded={handleEnded}
                    />
                  )}
                  {nextOverlay && nextVideo && (
                    <div className="absolute right-4 top-4 flex w-72 max-w-[85%] flex-col gap-2 rounded-xl border border-glass-border bg-background/95 p-3 shadow-xl backdrop-blur-md">
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
                          Vidéo suivante · {nextOverlay.countdown}s
                        </p>
                        <button
                          type="button"
                          onClick={() => setNextOverlay(null)}
                          aria-label="Fermer"
                          className="rounded-full p-1 text-muted-foreground hover:text-foreground"
                        >
                          <X className="size-3.5" />
                        </button>
                      </div>
                      <p className="line-clamp-2 text-sm font-medium text-foreground">{nextVideo.title}</p>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleSelect(nextVideo.id)}
                          className="flex-1 rounded-full bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground hover:opacity-90"
                        >
                          Lire maintenant
                        </button>
                        <button
                          type="button"
                          onClick={() => setNextOverlay(null)}
                          className="rounded-full border border-glass-border px-3 py-1.5 text-xs text-muted-foreground hover:text-foreground"
                        >
                          Fermer
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                {current && (
                  <div className="mt-4">
                    <h2 className="text-lg font-semibold text-foreground sm:text-xl">{current.title}</h2>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {formatDurationHuman(current.durationSeconds)}
                    </p>
                    {current.description && (
                      <p className="mt-3 text-sm text-muted-foreground">{current.description}</p>
                    )}
                  </div>
                )}

                {current && (
                  <div className="mt-5">
                    <button
                      type="button"
                      onClick={() => setNotesOpen((v) => !v)}
                      className="inline-flex items-center gap-2 rounded-full border border-glass-border bg-card px-3.5 py-1.5 text-xs text-muted-foreground hover:text-foreground"
                    >
                      <StickyNote className="size-3.5" />
                      {notesOpen ? "Masquer mes notes" : "Ajouter une note"}
                    </button>
                    {notesOpen && (
                      <div className="mt-3 rounded-2xl border border-glass-border bg-card/60 p-4 backdrop-blur-sm">
                        <label
                          htmlFor="video-notes"
                          className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground"
                        >
                          Mes notes
                        </label>
                        <textarea
                          id="video-notes"
                          value={note}
                          onChange={(e) => setNote(e.target.value)}
                          rows={4}
                          placeholder="Notez les points clés de cette vidéo…"
                          className="mt-2 w-full resize-y rounded-lg border border-glass-border bg-background/40 p-3 text-sm text-foreground outline-none focus-visible:ring-2 focus-visible:ring-primary"
                        />
                      </div>
                    )}
                  </div>
                )}
              </div>

              <aside className="min-w-0 lg:sticky lg:top-24 lg:h-[calc(100vh-8rem)]">
                <VideoPlaylist
                  videos={videos}
                  chapters={chapters}
                  currentId={current?.id ?? ""}
                  watchedIds={watchedIds}
                  onSelect={handleSelect}
                />
              </aside>
            </section>
          )}
        </div>
      </div>
    </main>
  );
}