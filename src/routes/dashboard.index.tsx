import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowRight,
  BookOpen,
  Layers,
  Library,
  Play,
  FileText,
  Layers3,
  Video,
  ListChecks,
  GraduationCap,
  ClipboardCheck,
  Sparkles,
  Target,
  Bell,
} from "lucide-react";

import {
  CONTINUE_LEARNING,
  RECENT_ITEMS,
  TIMELINE,
  PURCHASED,
  DAILY_GOAL,
  PROGRESS_SUMMARY,
  NOTIFICATIONS,
  type RecentItemType,
  type TimelineEventType,
} from "@/lib/dashboard-data";

export const Route = createFileRoute("/dashboard/")({
  component: DashboardHome,
});

function DashboardHome() {
  return (
    <div className="space-y-10">
      <DashboardHeader />
      <ContinueLearningCard />
      <QuickAccessGrid />
      <RecentlyVisited />
      <div className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
        <LearningTimeline />
        <div className="space-y-6">
          <PurchasedContentSummary />
          <DailyGoalCard />
          <NotificationsCard />
        </div>
      </div>
      <ProgressSummary />
    </div>
  );
}

function DashboardHeader() {
  return (
    <header>
      <h1 className="text-2xl font-semibold leading-tight text-foreground sm:text-3xl">
        Continuez votre apprentissage
      </h1>
      <p className="mt-2 text-sm text-muted-foreground sm:text-base">
        Reprenez rapidement là où vous vous êtes arrêté.
      </p>
    </header>
  );
}

function ContinueLearningCard() {
  if (!CONTINUE_LEARNING) return <DashboardEmptyState />;
  const c = CONTINUE_LEARNING;
  return (
    <section
      aria-label="Continuer votre apprentissage"
      className="glass-panel relative overflow-hidden rounded-3xl p-6 sm:p-8"
    >
      <div className="pointer-events-none absolute -right-24 -top-24 size-72 rounded-full bg-primary/15 blur-3xl" aria-hidden />
      <div className="relative flex flex-col gap-6 lg:flex-row lg:items-center">
        <div className="flex size-24 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary sm:size-28">
          <FileText className="size-10" strokeWidth={1.5} />
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-xs uppercase tracking-[0.16em] text-muted-foreground">
            Reprendre — {c.semesterTitle} · {c.moduleTitle}
          </p>
          <h2 className="mt-2 truncate font-display text-xl font-semibold text-foreground sm:text-2xl">
            {c.title}
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            {c.lastLocation} · {c.lastActivity}
          </p>
          <div className="mt-4">
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>Progression</span>
              <span className="font-medium text-foreground">{c.progress} %</span>
            </div>
            <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-muted/40">
              <div
                className="h-full rounded-full bg-primary transition-all"
                style={{ width: `${c.progress}%` }}
              />
            </div>
          </div>
        </div>
        <Link
          to={c.route as string}
          className="inline-flex shrink-0 items-center justify-center gap-2 self-start rounded-full bg-primary px-6 py-3 text-sm font-medium text-primary-foreground shadow-[0_16px_40px_-18px_color-mix(in_oklab,var(--primary)_85%,transparent)] transition-transform hover:-translate-y-0.5 lg:self-center"
        >
          <Play className="size-4" />
          Continuer
        </Link>
      </div>
    </section>
  );
}

function DashboardEmptyState() {
  return (
    <section className="glass-panel rounded-3xl p-8 text-center">
      <Sparkles className="mx-auto size-8 text-primary" />
      <h2 className="mt-4 font-display text-xl font-semibold">Commencez votre apprentissage</h2>
      <p className="mt-2 text-sm text-muted-foreground">
        Choisissez un semestre, un e-book ou une formation.
      </p>
      <Link
        to="/semestres"
        className="mt-6 inline-flex items-center justify-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-medium text-primary-foreground"
      >
        Explorer les semestres
      </Link>
    </section>
  );
}

const QUICK_ACCESS = [
  {
    to: "/semestres",
    label: "Semestres",
    text: "Vos modules et cours organisés par semestre.",
    icon: Layers,
  },
  {
    to: "/ebooks",
    label: "E-books",
    text: "Votre bibliothèque d'ouvrages médicaux.",
    icon: BookOpen,
  },
  {
    to: "/formations",
    label: "Formations",
    text: "Parcours vidéo et documents guidés.",
    icon: Library,
  },
] as const;

function QuickAccessGrid() {
  return (
    <section aria-label="Accès rapide">
      <h2 className="text-lg font-semibold text-foreground">Accès rapide</h2>
      <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {QUICK_ACCESS.map((q) => (
          <Link
            key={q.to}
            to={q.to}
            className="glass-panel group flex items-center gap-4 rounded-2xl p-5 transition-all hover:-translate-y-0.5 hover:border-primary/40"
          >
            <span className="inline-flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <q.icon className="size-5" strokeWidth={1.75} />
            </span>
            <div className="min-w-0 flex-1">
              <p className="font-display text-base font-semibold text-foreground">{q.label}</p>
              <p className="mt-0.5 truncate text-xs text-muted-foreground">{q.text}</p>
            </div>
            <ArrowRight className="size-4 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-primary" />
          </Link>
        ))}
      </div>
    </section>
  );
}

const RECENT_ICON: Record<RecentItemType, typeof FileText> = {
  Cours: BookOpen,
  "Résumé": FileText,
  Flashcards: Layers3,
  "Vidéo": Video,
  QCM: ListChecks,
  "E-book": BookOpen,
  Formation: Library,
  "Examen complet": ClipboardCheck,
};

function RecentlyVisited() {
  if (RECENT_ITEMS.length === 0) {
    return (
      <section aria-label="Consultés récemment">
        <h2 className="text-lg font-semibold text-foreground">Consultés récemment</h2>
        <div className="glass-panel mt-4 rounded-2xl p-6 text-center">
          <p className="text-sm font-medium">Aucune activité récente</p>
          <p className="mt-1 text-xs text-muted-foreground">
            Vos activités apparaîtront ici après vos premières révisions.
          </p>
        </div>
      </section>
    );
  }
  return (
    <section aria-label="Consultés récemment">
      <h2 className="text-lg font-semibold text-foreground">Consultés récemment</h2>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        {RECENT_ITEMS.map((it) => {
          const Icon = RECENT_ICON[it.type];
          return (
            <Link
              key={it.id}
              to={it.route as string}
              className="glass-panel group flex items-center gap-3 rounded-2xl px-4 py-3 transition-colors hover:border-primary/40"
            >
              <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <Icon className="size-4" strokeWidth={1.75} />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-[0.65rem] uppercase tracking-[0.14em] text-muted-foreground">
                  {it.type}
                </p>
                <p className="truncate text-sm font-medium text-foreground">{it.title}</p>
                <p className="truncate text-xs text-muted-foreground">
                  {it.context} · {it.time}
                </p>
              </div>
              <ArrowRight className="size-4 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-primary" />
            </Link>
          );
        })}
      </div>
    </section>
  );
}

const TIMELINE_ICON: Record<TimelineEventType, typeof FileText> = {
  course_completed: BookOpen,
  formation_completed: Library,
  ebook_completed: BookOpen,
  module_completed: Layers,
  exam_completed: ClipboardCheck,
  qcm_completed: ListChecks,
  video_watched: Video,
  flashcards_viewed: Layers3,
};

function LearningTimeline() {
  return (
    <section aria-label="Learning Timeline">
      <h2 className="text-lg font-semibold text-foreground">Learning Timeline</h2>
      <ol className="mt-4 space-y-3">
        {TIMELINE.map((ev) => {
          const Icon = TIMELINE_ICON[ev.type];
          return (
            <li
              key={ev.id}
              className="glass-panel flex items-start gap-3 rounded-2xl px-4 py-3"
            >
              <span className="mt-0.5 inline-flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <Icon className="size-4" strokeWidth={1.75} />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium text-foreground">{ev.label}</p>
                <p className="truncate text-sm text-muted-foreground">{ev.contentName}</p>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  {ev.time}
                  {ev.result ? ` · ${ev.result}` : ""}
                </p>
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}

function PurchasedContentSummary() {
  const items = [
    { label: `${PURCHASED.semesters} semestres actifs`, to: "/semestres", cta: "Voir mes semestres", icon: Layers },
    { label: `${PURCHASED.ebooks} e-books`, to: "/ebooks", cta: "Voir mes e-books", icon: BookOpen },
    { label: `${PURCHASED.formations} formation`, to: "/formations", cta: "Voir mes formations", icon: Library },
  ] as const;
  return (
    <section aria-label="Vos contenus" className="glass-panel rounded-2xl p-5">
      <div className="flex items-center gap-2">
        <GraduationCap className="size-4 text-primary" />
        <h2 className="text-sm font-semibold text-foreground">Vos contenus</h2>
      </div>
      <ul className="mt-3 space-y-2">
        {items.map((it) => (
          <li key={it.to} className="flex items-center justify-between gap-3 text-sm">
            <span className="flex items-center gap-2 text-muted-foreground">
              <it.icon className="size-4" strokeWidth={1.75} />
              {it.label}
            </span>
            <Link to={it.to} className="text-xs text-primary hover:underline">
              {it.cta}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

function DailyGoalCard() {
  const pct = Math.round((DAILY_GOAL.done / DAILY_GOAL.total) * 100);
  return (
    <section aria-label="Objectif du jour" className="glass-panel rounded-2xl p-5">
      <div className="flex items-center gap-2">
        <Target className="size-4 text-primary" />
        <h2 className="text-sm font-semibold text-foreground">Objectif du jour</h2>
      </div>
      <p className="mt-3 text-sm text-muted-foreground">
        <span className="font-medium text-foreground">
          {DAILY_GOAL.done} activités sur {DAILY_GOAL.total}
        </span>{" "}
        terminées
      </p>
      <div className="mt-2 h-1 overflow-hidden rounded-full bg-muted/40">
        <div className="h-full rounded-full bg-primary" style={{ width: `${pct}%` }} />
      </div>
      <p className="mt-3 text-xs text-muted-foreground">Continuez à votre rythme.</p>
    </section>
  );
}

function NotificationsCard() {
  if (NOTIFICATIONS.length === 0) return null;
  return (
    <section aria-label="Notifications" className="glass-panel rounded-2xl p-5">
      <div className="flex items-center gap-2">
        <Bell className="size-4 text-primary" />
        <h2 className="text-sm font-semibold text-foreground">Notifications</h2>
      </div>
      <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
        {NOTIFICATIONS.map((n) => (
          <li key={n.id} className="rounded-xl bg-primary/5 px-3 py-2">
            {n.text}
          </li>
        ))}
      </ul>
    </section>
  );
}

function ProgressSummary() {
  const stats = [
    { label: "Cours terminés", value: PROGRESS_SUMMARY.coursesCompleted },
    { label: "QCM répondus", value: PROGRESS_SUMMARY.qcmAnswered },
    { label: "Vidéos regardées", value: PROGRESS_SUMMARY.videosWatched },
    { label: "Flashcards vues", value: PROGRESS_SUMMARY.flashcardsViewed },
  ];
  return (
    <section aria-label="Progression globale">
      <h2 className="text-lg font-semibold text-foreground">Progression globale</h2>
      <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className="glass-panel rounded-2xl p-4">
            <p className="font-display text-2xl font-semibold text-foreground">{s.value}</p>
            <p className="mt-1 text-xs text-muted-foreground">{s.label}</p>
          </div>
        ))}
      </div>
    </section>
  );
}