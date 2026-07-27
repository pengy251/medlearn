export type ResumeContent = {
  courseId: string;
  title: string;
  pdfUrl: string;
  printAllowed: boolean;
};

/** Temporary mock résumé data. Real PDFs plugged in later. */
export const RESUME_BY_COURSE: Record<string, ResumeContent> = {
  "syndrome-coronarien-aigu": {
    courseId: "syndrome-coronarien-aigu",
    title: "Syndrome coronarien aigu",
    pdfUrl: "/sample-summary.pdf",
    printAllowed: true,
  },
};

export function getResumeForCourse(courseId: string): ResumeContent | null {
  // Fallback: every known course gets the sample PDF while real content is missing.
  if (RESUME_BY_COURSE[courseId]) return RESUME_BY_COURSE[courseId];
  return {
    courseId,
    title: courseId,
    pdfUrl: "/sample-summary.pdf",
    printAllowed: true,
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