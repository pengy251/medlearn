export type ContinueLearning = {
  type: "resume" | "flashcards" | "videos" | "qcm";
  semesterId: string;
  moduleId: string;
  courseId: string;
  title: string;
  moduleTitle: string;
  semesterTitle: string;
  progress: number;
  lastLocation: string;
  lastActivity: string;
  route: string;
};

export const CONTINUE_LEARNING: ContinueLearning | null = {
  type: "resume",
  semesterId: "s5",
  moduleId: "cardiologie",
  courseId: "syndrome-coronarien-aigu",
  title: "Syndrome coronarien aigu",
  moduleTitle: "Cardiologie",
  semesterTitle: "Semestre 5",
  progress: 68,
  lastLocation: "Résumé — page 18",
  lastActivity: "Il y a 2 heures",
  route: "/semestres/s5/module/cardiologie/course/syndrome-coronarien-aigu/resume",
};

export type RecentItemType =
  | "Cours"
  | "Résumé"
  | "Flashcards"
  | "Vidéo"
  | "QCM"
  | "E-book"
  | "Formation"
  | "Examen complet";

export type RecentItem = {
  id: string;
  type: RecentItemType;
  title: string;
  context: string;
  time: string;
  route: string;
};

export const RECENT_ITEMS: RecentItem[] = [
  {
    id: "r1",
    type: "Résumé",
    title: "Syndrome coronarien aigu",
    context: "Cardiologie · Semestre 5",
    time: "Il y a 2 h",
    route: "/semestres/s5/module/cardiologie/course/syndrome-coronarien-aigu/resume",
  },
  {
    id: "r2",
    type: "Cours",
    title: "Cardiologie",
    context: "Semestre 5",
    time: "Hier",
    route: "/semestres/s5/module/cardiologie",
  },
  {
    id: "r3",
    type: "E-book",
    title: "Cardiologie Clinique",
    context: "Bibliothèque",
    time: "Il y a 2 jours",
    route: "/ebooks/cardiologie-clinique",
  },
  {
    id: "r4",
    type: "Formation",
    title: "ECG Masterclass",
    context: "Formations",
    time: "Il y a 3 jours",
    route: "/formations",
  },
];

export type TimelineEventType =
  | "course_completed"
  | "formation_completed"
  | "ebook_completed"
  | "module_completed"
  | "exam_completed"
  | "qcm_completed"
  | "video_watched"
  | "flashcards_viewed";

export type TimelineEvent = {
  id: string;
  type: TimelineEventType;
  label: string;
  contentName: string;
  time: string;
  result?: string;
};

export const TIMELINE: TimelineEvent[] = [
  { id: "t1", type: "course_completed", label: "Cours terminé", contentName: "Syndrome coronarien aigu", time: "Il y a 2 heures" },
  { id: "t2", type: "formation_completed", label: "Formation terminée", contentName: "ECG Masterclass", time: "Hier" },
  { id: "t3", type: "exam_completed", label: "Examen complet terminé", contentName: "Session normale 2026", time: "Il y a 2 jours", result: "Score : 42 / 50" },
  { id: "t4", type: "qcm_completed", label: "QCM complétés", contentName: "Pneumologie — Chapitre 3", time: "Il y a 3 jours" },
  { id: "t5", type: "video_watched", label: "Vidéo regardée", contentName: "ECG normal — bases", time: "Il y a 4 jours" },
  { id: "t6", type: "ebook_completed", label: "E-book terminé", contentName: "Physiologie Intégrative", time: "La semaine dernière" },
];

export const PURCHASED = {
  semesters: 2,
  ebooks: 3,
  formations: 1,
};

export const DAILY_GOAL = {
  done: 3,
  total: 5,
};

export const PROGRESS_SUMMARY = {
  coursesCompleted: 24,
  qcmAnswered: 312,
  videosWatched: 47,
  flashcardsViewed: 580,
};

export const NOTIFICATIONS = [
  { id: "n1", text: "Votre accès à Semestre 5 a été activé." },
  { id: "n2", text: "Une nouvelle vidéo a été ajoutée à ECG Masterclass." },
];