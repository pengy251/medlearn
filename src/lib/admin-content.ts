import { useEffect, useRef, useState } from "react";

export type ContentStatus = "draft" | "published" | "hidden";

export type AdminSemester = { id: string; slug?: string; createdAt?: string; name: string; code: string; order: number; status: ContentStatus; image?: string | null };
export type AdminModule = { id: string; slug?: string; createdAt?: string; semesterId: string; title: string; order: number; status: ContentStatus; image?: string | null };
export type AdminSubmodule = { id: string; slug?: string; createdAt?: string; semesterId?: string; moduleId: string; title: string; description?: string; order: number; status: ContentStatus };
export type AdminCourse = { id: string; slug?: string; createdAt?: string; semesterId?: string; moduleId?: string; submoduleId: string; title: string; order: number; status: ContentStatus };
export type AdminSummary = { id: string; courseId: string; title: string; pdfName: string; printAllowed: boolean; status: ContentStatus };
export type AdminFlashcard = { id: string; courseId: string; question: string; answer: string; order: number };
export type AdminVideo = { id: string; courseId: string; title: string; url: string; duration: string; order: number; chapter?: string; status: ContentStatus };
/** Stable relationship chain shared by QCM sessions and questions. */
export type AdminQcmSession = {
  id: string;
  semesterId?: string;
  moduleId?: string;
  submoduleId?: string;
  courseId: string;
  type: "Normal" | "Rattrapage";
  year: number;
  label: string;
  createdAt?: string;
};
export type AdminQcmQuestion = {
  id: string;
  semesterId?: string;
  moduleId?: string;
  submoduleId?: string;
  courseId?: string;
  sessionId: string;
  originalNumber: string;
  text: string;
  type: "single" | "multiple";
  propositions: { key: string; text: string; correct: boolean }[];
  correctAnswers?: string[];
  proofSource?: string;
  proofImage?: string;
  imageName?: string;
  order: number;
  status: ContentStatus;
  createdAt?: string;
};
export type AdminExam = {
  id: string;
  slug?: string;
  semesterId?: string;
  moduleId: string;
  title: string;
  sessionType: "Normal" | "Rattrapage";
  year: number;
  /** Legacy manual count — the real count is selectedQuestionIds.length. */
  questionCount: number;
  timerMinutes: number;
  selectedQuestionIds?: string[];
  status: ContentStatus;
  createdAt?: string;
  updatedAt?: string;
};
/**
 * Question created directly inside a full exam ("examen complet").
 * It belongs only to its exam and never joins the course QCM bank.
 */
export type AdminExamQuestion = {
  id: string;
  scope: "exam_only";
  examId: string;
  semesterId?: string;
  moduleId?: string;
  courseId: null;
  sessionId: null;
  originalNumber: string;
  text: string;
  type: "single" | "multiple";
  propositions: { key: string; text: string; correct: boolean }[];
  correctAnswers: string[];
  image?: string | null;
  explanation?: string;
  proofSource?: string;
  proofImage?: string;
  order: number;
  status: ContentStatus;
  createdAt?: string;
  updatedAt?: string;
};
export type AdminEbook = { id: string; title: string; category: string; pdfName: string; pages: number; description: string; status: ContentStatus };
export type AdminFormationChapter = { id: string; title: string; items: { id: string; kind: "video" | "pdf"; title: string; url?: string }[] };
export type AdminFormation = { id: string; title: string; description: string; thumbnail?: string; chapters: AdminFormationChapter[]; status: ContentStatus };

const KEYS = {
  sem: "medlearn:admin:c:semesters",
  mod: "medlearn:admin:c:modules",
  sub: "medlearn:admin:c:submodules",
  crs: "medlearn:admin:c:courses",
  sum: "medlearn:admin:c:summaries",
  flash: "medlearn:admin:c:flashcards",
  vid: "medlearn:admin:c:videos",
  qcmS: "medlearn:admin:c:qcm-sessions",
  qcmQ: "medlearn:admin:c:qcm-questions",
  exam: "medlearn:admin:c:exams",
  examQ: "medlearn:admin:c:exam-questions",
  ebook: "medlearn:admin:c:ebooks",
  form: "medlearn:admin:c:formations",
};
const EVENT = "medlearn-admin-content";

function read<T>(key: string): T[] {
  if (typeof window === "undefined") return [];
  try {
    return JSON.parse(window.localStorage.getItem(key) ?? "[]") as T[];
  } catch {
    return [];
  }
}
function write<T>(key: string, v: T[]) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(key, JSON.stringify(v));
  window.dispatchEvent(new CustomEvent(EVENT));
}

/** Notify every subscribed view that stored content changed. */
export function notifyContentChanged() {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent(EVENT));
}

/** Development-only: wipe every locally created content item. */
export function resetAllLocalContent() {
  if (typeof window === "undefined") return;
  for (const k of Object.values(KEYS)) window.localStorage.removeItem(k);
  // Local edits applied to seeded demo content.
  window.localStorage.removeItem("medlearn:admin:c:seed-overrides");
  notifyContentChanged();
}


function id(prefix: string) {
  return `${prefix}_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
}

/** Drop undefined keys so a partial patch never erases an existing value. */
function clean<T extends object>(patch: T): Partial<T> {
  return Object.fromEntries(Object.entries(patch).filter(([, v]) => v !== undefined)) as Partial<T>;
}


/** Stable UUID for exam-only questions. */
function newUuid() {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) return crypto.randomUUID();
  return id("exq");
}

export const adminContent = {
  semesters: {
    list: () => read<AdminSemester>(KEYS.sem),
    add: (v: Omit<AdminSemester, "id"> & { id?: string }) => {
      const item: AdminSemester = { ...v, id: v.id ?? id("sem") };
      write(KEYS.sem, [...read<AdminSemester>(KEYS.sem), item]);
      return item;
    },
    remove: (i: string) => write(KEYS.sem, read<AdminSemester>(KEYS.sem).filter((s) => s.id !== i)),
  },
  modules: {
    list: (semesterId?: string) => read<AdminModule>(KEYS.mod).filter((m) => !semesterId || m.semesterId === semesterId),
    add: (v: Omit<AdminModule, "id"> & { id?: string }) => {
      const item: AdminModule = { ...v, id: v.id ?? id("mod") };
      write(KEYS.mod, [...read<AdminModule>(KEYS.mod), item]);
      return item;
    },
    remove: (i: string) => write(KEYS.mod, read<AdminModule>(KEYS.mod).filter((s) => s.id !== i)),
  },
  submodules: {
    list: (moduleId?: string) => read<AdminSubmodule>(KEYS.sub).filter((m) => !moduleId || m.moduleId === moduleId),
    add: (v: Omit<AdminSubmodule, "id"> & { id?: string }) => {
      const item: AdminSubmodule = { ...v, id: v.id ?? id("sub") };
      write(KEYS.sub, [...read<AdminSubmodule>(KEYS.sub), item]);
      return item;
    },
    remove: (i: string) => write(KEYS.sub, read<AdminSubmodule>(KEYS.sub).filter((s) => s.id !== i)),
  },
  courses: {
    list: (submoduleId?: string) => read<AdminCourse>(KEYS.crs).filter((m) => !submoduleId || m.submoduleId === submoduleId),
    add: (v: Omit<AdminCourse, "id"> & { id?: string }) => {
      const item: AdminCourse = { ...v, id: v.id ?? id("crs") };
      write(KEYS.crs, [...read<AdminCourse>(KEYS.crs), item]);
      return item;
    },
    remove: (i: string) => write(KEYS.crs, read<AdminCourse>(KEYS.crs).filter((s) => s.id !== i)),
  },
  summaries: {
    list: (courseId?: string) => read<AdminSummary>(KEYS.sum).filter((m) => !courseId || m.courseId === courseId),
    add: (v: Omit<AdminSummary, "id">) => write(KEYS.sum, [...read<AdminSummary>(KEYS.sum), { ...v, id: id("sum") }]),
    update: (i: string, patch: Partial<AdminSummary>) =>
      write(KEYS.sum, read<AdminSummary>(KEYS.sum).map((s) => (s.id === i ? { ...s, ...clean(patch) } : s))),
    remove: (i: string) => write(KEYS.sum, read<AdminSummary>(KEYS.sum).filter((s) => s.id !== i)),
  },
  flashcards: {
    list: (courseId?: string) => read<AdminFlashcard>(KEYS.flash).filter((m) => !courseId || m.courseId === courseId),
    addMany: (v: Omit<AdminFlashcard, "id">[]) =>
      write(KEYS.flash, [...read<AdminFlashcard>(KEYS.flash), ...v.map((x) => ({ ...x, id: id("fc") }))]),
    update: (i: string, patch: Partial<AdminFlashcard>) =>
      write(KEYS.flash, read<AdminFlashcard>(KEYS.flash).map((s) => (s.id === i ? { ...s, ...clean(patch) } : s))),
    remove: (i: string) => write(KEYS.flash, read<AdminFlashcard>(KEYS.flash).filter((s) => s.id !== i)),
  },
  videos: {
    list: (courseId?: string) => read<AdminVideo>(KEYS.vid).filter((m) => !courseId || m.courseId === courseId),
    add: (v: Omit<AdminVideo, "id">) => write(KEYS.vid, [...read<AdminVideo>(KEYS.vid), { ...v, id: id("vid") }]),
    update: (i: string, patch: Partial<AdminVideo>) =>
      write(KEYS.vid, read<AdminVideo>(KEYS.vid).map((s) => (s.id === i ? { ...s, ...clean(patch) } : s))),
    remove: (i: string) => write(KEYS.vid, read<AdminVideo>(KEYS.vid).filter((s) => s.id !== i)),
  },
  qcmSessions: {
    all: () => read<AdminQcmSession>(KEYS.qcmS),
    list: (courseId?: string) => read<AdminQcmSession>(KEYS.qcmS).filter((m) => !courseId || m.courseId === courseId),
    add: (v: Omit<AdminQcmSession, "id">) => {
      const item = { ...v, id: id("qs"), createdAt: v.createdAt ?? new Date().toISOString() };
      write(KEYS.qcmS, [...read<AdminQcmSession>(KEYS.qcmS), item]);
      return item.id;
    },
    update: (i: string, patch: Partial<AdminQcmSession>) =>
      write(KEYS.qcmS, read<AdminQcmSession>(KEYS.qcmS).map((s) => (s.id === i ? { ...s, ...clean(patch) } : s))),
    remove: (i: string) => write(KEYS.qcmS, read<AdminQcmSession>(KEYS.qcmS).filter((s) => s.id !== i)),
  },
  qcmQuestions: {
    all: () => read<AdminQcmQuestion>(KEYS.qcmQ),
    list: (sessionId?: string) => read<AdminQcmQuestion>(KEYS.qcmQ).filter((m) => !sessionId || m.sessionId === sessionId),
    add: (v: Omit<AdminQcmQuestion, "id">) => {
      const item: AdminQcmQuestion = {
        ...v,
        id: id("qq"),
        createdAt: v.createdAt ?? new Date().toISOString(),
        correctAnswers: v.correctAnswers ?? v.propositions.filter((p) => p.correct).map((p) => p.key),
      };
      write(KEYS.qcmQ, [...read<AdminQcmQuestion>(KEYS.qcmQ), item]);
      return item;
    },
    update: (i: string, patch: Partial<AdminQcmQuestion>) =>
      write(KEYS.qcmQ, read<AdminQcmQuestion>(KEYS.qcmQ).map((s) => (s.id === i ? { ...s, ...clean(patch) } : s))),
    remove: (i: string) => write(KEYS.qcmQ, read<AdminQcmQuestion>(KEYS.qcmQ).filter((s) => s.id !== i)),
  },

  exams: {
    list: (moduleId?: string) => read<AdminExam>(KEYS.exam).filter((m) => !moduleId || m.moduleId === moduleId),
    get: (examId: string) => read<AdminExam>(KEYS.exam).find((e) => e.id === examId) ?? null,
    add: (v: Omit<AdminExam, "id"> & { id?: string }) => {
      const item: AdminExam = { ...v, id: v.id ?? id("ex") };
      write(KEYS.exam, [...read<AdminExam>(KEYS.exam), item]);
      return item;
    },
    update: (examId: string, patch: Partial<AdminExam>) =>
      write(
        KEYS.exam,
        read<AdminExam>(KEYS.exam).map((e) =>
          e.id === examId ? { ...e, ...patch, updatedAt: new Date().toISOString() } : e,
        ),
      ),
    remove: (i: string) => write(KEYS.exam, read<AdminExam>(KEYS.exam).filter((s) => s.id !== i)),
  },
  /** Exam-only questions — stored apart from the course QCM bank. */
  examQuestions: {
    all: () => read<AdminExamQuestion>(KEYS.examQ),
    list: (examId?: string) =>
      read<AdminExamQuestion>(KEYS.examQ)
        .filter((q) => !examId || q.examId === examId)
        .sort((a, b) => a.order - b.order),
    get: (qid: string) => read<AdminExamQuestion>(KEYS.examQ).find((q) => q.id === qid) ?? null,
    add: (v: Omit<AdminExamQuestion, "id" | "scope" | "courseId" | "sessionId"> & { id?: string }) => {
      const now = new Date().toISOString();
      const item: AdminExamQuestion = {
        ...v,
        id: v.id ?? newUuid(),
        scope: "exam_only",
        courseId: null,
        sessionId: null,
        correctAnswers: v.correctAnswers ?? v.propositions.filter((p) => p.correct).map((p) => p.key),
        createdAt: v.createdAt ?? now,
        updatedAt: now,
      };
      write(KEYS.examQ, [...read<AdminExamQuestion>(KEYS.examQ), item]);
      return item;
    },
    update: (qid: string, patch: Partial<AdminExamQuestion>) =>
      write(
        KEYS.examQ,
        read<AdminExamQuestion>(KEYS.examQ).map((q) =>
          q.id === qid ? { ...q, ...patch, updatedAt: new Date().toISOString() } : q,
        ),
      ),
    remove: (qid: string) =>
      write(KEYS.examQ, read<AdminExamQuestion>(KEYS.examQ).filter((q) => q.id !== qid)),
    removeByExam: (examId: string) =>
      write(KEYS.examQ, read<AdminExamQuestion>(KEYS.examQ).filter((q) => q.examId !== examId)),
  },
  ebooks: {
    list: () => read<AdminEbook>(KEYS.ebook),
    add: (v: Omit<AdminEbook, "id">) => write(KEYS.ebook, [...read<AdminEbook>(KEYS.ebook), { ...v, id: id("eb") }]),
    remove: (i: string) => write(KEYS.ebook, read<AdminEbook>(KEYS.ebook).filter((s) => s.id !== i)),
  },
  formations: {
    list: () => read<AdminFormation>(KEYS.form),
    get: (fid: string) => read<AdminFormation>(KEYS.form).find((f) => f.id === fid) ?? null,
    add: (v: Omit<AdminFormation, "id">) => write(KEYS.form, [...read<AdminFormation>(KEYS.form), { ...v, id: id("fm") }]),
    update: (fid: string, patch: Partial<AdminFormation>) =>
      write(KEYS.form, read<AdminFormation>(KEYS.form).map((f) => (f.id === fid ? { ...f, ...patch } : f))),
    remove: (i: string) => write(KEYS.form, read<AdminFormation>(KEYS.form).filter((s) => s.id !== i)),
  },
};

export function useContentSubscribe<T>(read: () => T): T {
  // `read` is usually an inline arrow: keep it in a ref so the effect stays stable.
  const readRef = useRef(read);
  readRef.current = read;
  const [v, setV] = useState<T>(() => readRef.current());
  useEffect(() => {
    const on = () => setV(readRef.current());
    on();
    window.addEventListener(EVENT, on);
    window.addEventListener("storage", on);
    return () => {
      window.removeEventListener(EVENT, on);
      window.removeEventListener("storage", on);
    };
  }, []);
  return v;
}


export function useAutosaveDraft(key: string, value: unknown) {
  const [savedAt, setSavedAt] = useState<number | null>(null);
  useEffect(() => {
    if (typeof window === "undefined") return;
    const t = setTimeout(() => {
      window.localStorage.setItem(`medlearn:admin:draft:${key}`, JSON.stringify(value));
      setSavedAt(Date.now());
    }, 500);
    return () => clearTimeout(t);
  }, [key, value]);
  return savedAt;
}

export function readDraft<T>(key: string): T | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(`medlearn:admin:draft:${key}`);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}