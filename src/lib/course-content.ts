import { listSummaries, publishedOnly } from "./course-repository";

export type ResumeContent = {
  courseId: string;
  title: string;
  pdfUrl: string;
  printAllowed: boolean;
};

/** Reads the SHARED course repository (seeded demo + local + overrides). */
export function getResumeForCourse(courseId: string): ResumeContent | null {
  const summary = publishedOnly(listSummaries(courseId))[0];
  if (!summary) return null;
  return {
    courseId,
    title: summary.title,
    pdfUrl: summary.fileUrl,
    printAllowed: summary.printAllowed,
  };
}

const PROGRESS_KEY = "medlearn:resume-progress";

type ProgressMap = Record<string, { page: number; total: number; updatedAt: number }>;

function readMap(): ProgressMap {
  if (typeof window === "undefined") return {};
  try {
    return JSON.parse(window.localStorage.getItem(PROGRESS_KEY) ?? "{}") as ProgressMap;
  } catch {
    return {};
  }
}

export function getReadingProgress(courseId: string) {
  const map = readMap();
  return map[courseId] ?? null;
}

export function saveReadingProgress(courseId: string, page: number, total: number) {
  if (typeof window === "undefined") return;
  const map = readMap();
  map[courseId] = { page, total, updatedAt: Date.now() };
  window.localStorage.setItem(PROGRESS_KEY, JSON.stringify(map));
}