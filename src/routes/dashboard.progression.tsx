import { createFileRoute } from "@tanstack/react-router";

import { PROGRESS_SUMMARY } from "@/lib/dashboard-data";

export const Route = createFileRoute("/dashboard/progression")({
  head: () => ({
    meta: [
      { title: "Progression — MedLearn" },
      { name: "description", content: "Suivez votre progression sur MedLearn." },
      { property: "og:title", content: "Progression — MedLearn" },
      { property: "og:description", content: "Suivez votre progression sur MedLearn." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: ProgressionPage,
});

function ProgressionPage() {
  const stats = [
    { label: "Cours terminés", value: PROGRESS_SUMMARY.coursesCompleted },
    { label: "QCM répondus", value: PROGRESS_SUMMARY.qcmAnswered },
    { label: "Vidéos regardées", value: PROGRESS_SUMMARY.videosWatched },
    { label: "Flashcards vues", value: PROGRESS_SUMMARY.flashcardsViewed },
  ];
  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-semibold text-foreground sm:text-3xl">Progression</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Un aperçu clair de votre activité sur MedLearn.
        </p>
      </header>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className="glass-panel rounded-2xl p-5">
            <p className="font-display text-3xl font-semibold text-foreground">{s.value}</p>
            <p className="mt-1 text-xs text-muted-foreground">{s.label}</p>
          </div>
        ))}
      </div>
    </div>
  );
}