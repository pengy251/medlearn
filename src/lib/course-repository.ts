/**
 * Temporary local development persistence — replace with Supabase.
 *
 * ONE shared course-content repository used by BOTH the student interface and
 * the admin interface. It merges, by stable id:
 *   - seeded demo content (src/lib/seed-content.ts, source "demo")
 *   - locally created content (localStorage via adminContent, source "local")
 *   - local overrides applied to seeded items (edits)
 *   - archive / delete tombstones (admin-lifecycle)
 *
 * Seed constants are never mutated: edits become overrides, removals become
 * tombstones, so deleted demo content never comes back after a refresh.
 */
import {
  adminContent,
  notifyContentChanged,
  useContentSubscribe,
  type ContentStatus,
} from "./admin-content";
import { filterVisible, isArchived } from "./admin-lifecycle";
import {
  SEED_FLASHCARDS,
  SEED_QCM_QUESTIONS,
  SEED_QCM_SESSIONS,
  SEED_SUMMARIES,
  SEED_VIDEOS,
} from "./seed-content";

export type RepoSource = "demo" | "local";

export type RepoSummary = {
  id: string;
  courseId: string;
  title: string;
  fileUrl: string;
  fileName: string;
  printAllowed: boolean;
  status: ContentStatus;
  source: RepoSource;
};
export type RepoFlashcard = {
  id: string;
  courseId: string;
  question: string;
  answer: string;
  order: number;
  status: ContentStatus;
  source: RepoSource;
};
export type RepoVideo = {
  id: string;
  courseId: string;
  title: string;
  description?: string;
  videoUrl: string;
  thumbnail: string | null;
  durationSeconds: number;
  chapter: string | null;
  order: number;
  status: ContentStatus;
  source: RepoSource;
};
export type RepoQcmSession = {
  id: string;
  courseId: string;
  type: "Normal" | "Rattrapage";
  year: number;
  label: string;
  order: number;
  status: ContentStatus;
  source: RepoSource;
};
export type RepoProposition = { key: string; text: string; correct: boolean };
export type RepoQcmQuestion = {
  id: string;
  courseId: string;
  sessionId: string;
  originalNumber: string;
  text: string;
  type: "single" | "multiple";
  propositions: RepoProposition[];
  correctAnswers: string[];
  images: string[];
  proofSource: string | null;
  proofImage: string | null;
  order: number;
  status: ContentStatus;
  source: RepoSource;
};

export type RepoKind = "summary" | "flashcard" | "video" | "qcm_session" | "qcm_question";

/* --------------------------- seed overrides ------------------------------ */

const OVERRIDES_KEY = "medlearn:admin:c:seed-overrides";

type OverrideMap = Record<string, Record<string, unknown>>;

function readOverrides(): OverrideMap {
  if (typeof window === "undefined") return {};
  try {
    return JSON.parse(window.localStorage.getItem(OVERRIDES_KEY) ?? "{}") as OverrideMap;
  } catch {
    return {};
  }
}

function writeOverrides(map: OverrideMap) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(OVERRIDES_KEY, JSON.stringify(map));
  notifyContentChanged();
}

/** Persist an edit made to a seeded demo item: { seedId, changes }. */
export function saveSeedOverride(kind: RepoKind, seedId: string, changes: Record<string, unknown>) {
  const map = readOverrides();
  map[`${kind}:${seedId}`] = { ...(map[`${kind}:${seedId}`] ?? {}), ...changes };
  writeOverrides(map);
}

export function resetSeedOverrides() {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(OVERRIDES_KEY);
  notifyContentChanged();
}

function withOverride<T extends { id: string }>(kind: RepoKind, item: T): T {
  const patch = readOverrides()[`${kind}:${item.id}`];
  return patch ? ({ ...item, ...patch } as T) : item;
}

/* ------------------------------- helpers --------------------------------- */

export function parseDuration(value: string | undefined): number {
  if (!value) return 0;
  const parts = value.split(":").map((p) => parseInt(p, 10) || 0);
  if (parts.length === 3) return parts[0] * 3600 + parts[1] * 60 + parts[2];
  if (parts.length === 2) return parts[0] * 60 + parts[1];
  return parts[0] ?? 0;
}

export function formatSeconds(total: number): string {
  const s = Math.max(0, Math.floor(total));
  const m = Math.floor(s / 60);
  return `${m}:${String(s % 60).padStart(2, "0")}`;
}

/** Merge two lists by stable id (local wins) and drop archived/deleted items. */
function merge<T extends { id: string }>(kind: RepoKind, demo: T[], local: T[]): T[] {
  const byId = new Map<string, T>();
  for (const d of demo) byId.set(d.id, withOverride(kind, d));
  for (const l of local) byId.set(l.id, l);
  const lifecycleType =
    kind === "summary"
      ? "summary"
      : kind === "flashcard"
        ? "flashcard"
        : kind === "video"
          ? "video"
          : kind === "qcm_session"
            ? "qcm_session"
            : "qcm_question";
  return filterVisible(lifecycleType, Array.from(byId.values()));
}

/* -------------------------------- listing -------------------------------- */

export function listSummaries(courseId: string): RepoSummary[] {
  const demo = SEED_SUMMARIES.filter((s) => s.courseId === courseId).map((s) => ({
    ...s,
    status: s.status as ContentStatus,
    source: "demo" as const,
  }));
  const local: RepoSummary[] = adminContent.summaries.list(courseId).map((s) => ({
    id: s.id,
    courseId: s.courseId,
    title: s.title,
    fileUrl: "/sample-summary.pdf",
    fileName: s.pdfName,
    printAllowed: s.printAllowed,
    status: s.status,
    source: "local",
  }));
  return merge("summary", demo, local);
}

export function listFlashcards(courseId: string): RepoFlashcard[] {
  const demo = SEED_FLASHCARDS.filter((f) => f.courseId === courseId).map((f) => ({
    ...f,
    status: f.status as ContentStatus,
    source: "demo" as const,
  }));
  const local: RepoFlashcard[] = adminContent.flashcards.list(courseId).map((f) => ({
    id: f.id,
    courseId: f.courseId,
    question: f.question,
    answer: f.answer,
    order: f.order,
    status: "published",
    source: "local",
  }));
  return merge("flashcard", demo, local).sort((a, b) => a.order - b.order);
}

export function listVideos(courseId: string): RepoVideo[] {
  const demo = SEED_VIDEOS.filter((v) => v.courseId === courseId).map((v) => ({
    ...v,
    status: v.status as ContentStatus,
    source: "demo" as const,
  }));
  const local: RepoVideo[] = adminContent.videos.list(courseId).map((v) => ({
    id: v.id,
    courseId: v.courseId,
    title: v.title,
    videoUrl: v.url,
    thumbnail: null,
    durationSeconds: parseDuration(v.duration),
    chapter: v.chapter ?? null,
    order: v.order,
    status: v.status,
    source: "local",
  }));
  return merge("video", demo, local).sort((a, b) => a.order - b.order);
}

export function listQcmSessions(courseId: string): RepoQcmSession[] {
  const demo = SEED_QCM_SESSIONS.filter((s) => s.courseId === courseId).map((s) => ({
    ...s,
    status: s.status as ContentStatus,
    source: "demo" as const,
  }));
  const local: RepoQcmSession[] = adminContent.qcmSessions.list(courseId).map((s, i) => ({
    id: s.id,
    courseId: s.courseId,
    type: s.type,
    year: s.year,
    label: s.label,
    order: 1000 + i,
    status: "published",
    source: "local",
  }));
  return merge("qcm_session", demo, local).sort(
    (a, b) => b.year - a.year || a.type.localeCompare(b.type) || a.order - b.order,
  );
}

export function listQcmQuestions(sessionId: string): RepoQcmQuestion[] {
  const demo = SEED_QCM_QUESTIONS.filter((q) => q.sessionId === sessionId).map((q) => ({
    ...q,
    status: q.status as ContentStatus,
    source: "demo" as const,
  }));
  const local: RepoQcmQuestion[] = adminContent.qcmQuestions.list(sessionId).map((q) => ({
    id: q.id,
    courseId: q.courseId ?? "",
    sessionId: q.sessionId,
    originalNumber: q.originalNumber,
    text: q.text,
    type: q.type,
    propositions: q.propositions,
    correctAnswers: q.correctAnswers ?? q.propositions.filter((p) => p.correct).map((p) => p.key),
    images: q.imageName ? [q.imageName] : [],
    proofSource: q.proofSource ?? null,
    proofImage: q.proofImage ?? null,
    order: q.order,
    status: q.status,
    source: "local",
  }));
  return merge("qcm_question", demo, local).sort((a, b) => a.order - b.order);
}

export function listCourseQuestions(courseId: string): RepoQcmQuestion[] {
  return listQcmSessions(courseId).flatMap((s) => listQcmQuestions(s.id));
}

/**
 * Resolve a single QCM question by stable id across the WHOLE merged
 * repository (seeded demo + local + overrides), whatever its course.
 * Used by full exams, which reference questions by id only.
 */
export function findQcmQuestion(id: string): RepoQcmQuestion | null {
  const sessionIds = new Set<string>([
    ...SEED_QCM_QUESTIONS.map((q) => q.sessionId),
    ...adminContent.qcmQuestions.all().map((q) => q.sessionId),
  ]);
  for (const sid of sessionIds) {
    const found = listQcmQuestions(sid).find((q) => q.id === id);
    if (found) return found;
  }
  return null;
}

/** Counters computed from the merged repository — never hardcoded. */
export function courseCounts(courseId: string) {
  const sessions = listQcmSessions(courseId);
  return {
    summaries: listSummaries(courseId).length,
    flashcards: listFlashcards(courseId).length,
    videos: listVideos(courseId).length,
    qcmSessions: sessions.length,
    qcmQuestions: sessions.reduce((n, s) => n + listQcmQuestions(s.id).length, 0),
  };
}

/** Student-facing filter: archived/hidden items are excluded. */
export function publishedOnly<T extends { status: ContentStatus }>(items: T[]): T[] {
  return items.filter((i) => i.status === "published");
}

export function isItemArchived(kind: RepoKind, id: string) {
  return isArchived(kind === "summary" ? "summary" : kind === "flashcard" ? "flashcard" : kind === "video" ? "video" : kind === "qcm_session" ? "qcm_session" : "qcm_question", id);
}

/* ------------------------------- mutations -------------------------------- */

export function updateSummary(item: RepoSummary, patch: Partial<RepoSummary>) {
  if (item.source === "demo") return saveSeedOverride("summary", item.id, patch);
  adminContent.summaries.update(item.id, {
    title: patch.title,
    pdfName: patch.fileName,
    printAllowed: patch.printAllowed,
    status: patch.status,
  });
}

export function updateFlashcard(item: RepoFlashcard, patch: Partial<RepoFlashcard>) {
  if (item.source === "demo") return saveSeedOverride("flashcard", item.id, patch);
  adminContent.flashcards.update(item.id, patch);
}

export function updateVideo(item: RepoVideo, patch: Partial<RepoVideo>) {
  if (item.source === "demo") return saveSeedOverride("video", item.id, patch);
  adminContent.videos.update(item.id, {
    title: patch.title,
    url: patch.videoUrl,
    duration: patch.durationSeconds != null ? formatSeconds(patch.durationSeconds) : undefined,
    chapter: patch.chapter ?? undefined,
    order: patch.order,
    status: patch.status,
  });
}

export function updateQcmSession(item: RepoQcmSession, patch: Partial<RepoQcmSession>) {
  if (item.source === "demo") return saveSeedOverride("qcm_session", item.id, patch);
  adminContent.qcmSessions.update(item.id, {
    type: patch.type,
    year: patch.year,
    label: patch.label,
  });
}

export function updateQcmQuestion(item: RepoQcmQuestion, patch: Partial<RepoQcmQuestion>) {
  if (item.source === "demo") return saveSeedOverride("qcm_question", item.id, patch);
  adminContent.qcmQuestions.update(item.id, {
    originalNumber: patch.originalNumber,
    text: patch.text,
    type: patch.type,
    propositions: patch.propositions,
    correctAnswers: patch.correctAnswers,
    order: patch.order,
    status: patch.status,
  });
}

/** Duplicating always produces a NEW locally-stored item. */
export function duplicateSummary(item: RepoSummary) {
  adminContent.summaries.add({
    courseId: item.courseId,
    title: `${item.title} (copie)`,
    pdfName: item.fileName,
    printAllowed: item.printAllowed,
    status: "draft",
  });
}

export function duplicateFlashcard(item: RepoFlashcard) {
  adminContent.flashcards.addMany([
    { courseId: item.courseId, question: item.question, answer: item.answer, order: item.order + 1 },
  ]);
}

export function duplicateVideo(item: RepoVideo) {
  adminContent.videos.add({
    courseId: item.courseId,
    title: `${item.title} (copie)`,
    url: item.videoUrl,
    duration: formatSeconds(item.durationSeconds),
    chapter: item.chapter ?? undefined,
    order: item.order + 1,
    status: "draft",
  });
}

export function duplicateQcmSession(item: RepoQcmSession) {
  const newId = adminContent.qcmSessions.add({
    courseId: item.courseId,
    type: item.type,
    year: item.year,
    label: `${item.label} (copie)`,
  });
  for (const q of listQcmQuestions(item.id)) {
    adminContent.qcmQuestions.add({
      courseId: item.courseId,
      sessionId: newId,
      originalNumber: q.originalNumber,
      text: q.text,
      type: q.type,
      propositions: q.propositions,
      correctAnswers: q.correctAnswers,
      order: q.order,
      status: q.status,
    });
  }
}

/** Removal of the concrete localStorage row (seed items only get a tombstone). */
export const removeLocal = {
  summary: (id: string) => adminContent.summaries.remove(id),
  flashcard: (id: string) => adminContent.flashcards.remove(id),
  video: (id: string) => adminContent.videos.remove(id),
  qcm_session: (id: string) => adminContent.qcmSessions.remove(id),
  qcm_question: (id: string) => adminContent.qcmQuestions.remove(id),
};

/* --------------------------------- hooks ---------------------------------- */

export function useSummaries(courseId: string) {
  return useContentSubscribe(() => listSummaries(courseId));
}
export function useFlashcards(courseId: string) {
  return useContentSubscribe(() => listFlashcards(courseId));
}
export function useVideos(courseId: string) {
  return useContentSubscribe(() => listVideos(courseId));
}
export function useQcmSessions(courseId: string) {
  return useContentSubscribe(() => listQcmSessions(courseId));
}
export function useQcmQuestions(sessionId: string) {
  return useContentSubscribe(() => listQcmQuestions(sessionId));
}
export function useCourseCounts(courseId: string) {
  return useContentSubscribe(() => courseCounts(courseId));
}
