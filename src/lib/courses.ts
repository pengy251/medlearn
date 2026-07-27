import { filterVisible } from "./admin-lifecycle";
import { courseCounts } from "./course-repository";

export type CourseStatus = "not_started" | "in_progress" | "completed";

export type Submodule = {
  id: string;
  moduleId: string;
  title: string;
  description?: string;
  order: number;
};

export type Course = {
  id: string;
  submoduleId: string;
  title: string;
  image: string | null;
  progress: number;
  status: CourseStatus;
  summaryAvailable: boolean;
  flashcardsCount: number | null;
  videosCount: number | null;
  qcmTotal: number | null;
  qcmAnswered: number | null;
  order: number;
};

/** Temporary mock sub-modules per module. Replaced by real data later. */
export const SUBMODULES_BY_MODULE: Record<string, Submodule[]> = {
  cardiologie: [
    { id: "semiologie-cv", moduleId: "cardiologie", title: "Sémiologie cardiovasculaire", description: "Bases de l'examen clinique et exploration", order: 1 },
    { id: "pathologies-coronariennes", moduleId: "cardiologie", title: "Pathologies coronariennes", description: "Angor, syndromes coronariens aigus", order: 2 },
    { id: "insuffisance-valvulopathies", moduleId: "cardiologie", title: "Insuffisance cardiaque et valvulopathies", order: 3 },
  ],
};

/** Temporary mock courses per sub-module. */
export const COURSES_BY_SUBMODULE: Record<string, Course[]> = {
  "semiologie-cv": [
    { id: "examen-clinique-cv", submoduleId: "semiologie-cv", title: "Examen clinique cardiovasculaire", image: null, progress: 100, status: "completed", summaryAvailable: true, flashcardsCount: 42, videosCount: 4, qcmTotal: 60, qcmAnswered: 60, order: 1 },
    { id: "ecg-normal", submoduleId: "semiologie-cv", title: "ECG normal", image: null, progress: 70, status: "in_progress", summaryAvailable: true, flashcardsCount: 56, videosCount: 5, qcmTotal: 90, qcmAnswered: 63, order: 2 },
    { id: "auscultation-cardiaque", submoduleId: "semiologie-cv", title: "Auscultation cardiaque", image: null, progress: 25, status: "in_progress", summaryAvailable: true, flashcardsCount: 30, videosCount: 3, qcmTotal: 40, qcmAnswered: 10, order: 3 },
    { id: "pression-arterielle", submoduleId: "semiologie-cv", title: "Pression artérielle", image: null, progress: 0, status: "not_started", summaryAvailable: true, flashcardsCount: 24, videosCount: 2, qcmTotal: 30, qcmAnswered: 0, order: 4 },
  ],
  "pathologies-coronariennes": [
    { id: "syndrome-coronarien-aigu", submoduleId: "pathologies-coronariennes", title: "Syndrome coronarien aigu", image: null, progress: 65, status: "in_progress", summaryAvailable: true, flashcardsCount: 84, videosCount: 6, qcmTotal: 120, qcmAnswered: 78, order: 1 },
    { id: "angor-stable", submoduleId: "pathologies-coronariennes", title: "Angor stable", image: null, progress: 40, status: "in_progress", summaryAvailable: true, flashcardsCount: 50, videosCount: 4, qcmTotal: 60, qcmAnswered: 24, order: 2 },
    { id: "infarctus-myocarde", submoduleId: "pathologies-coronariennes", title: "Infarctus du myocarde", image: null, progress: 0, status: "not_started", summaryAvailable: true, flashcardsCount: 72, videosCount: 5, qcmTotal: 90, qcmAnswered: 0, order: 3 },
  ],
  "insuffisance-valvulopathies": [
    { id: "insuffisance-cardiaque", submoduleId: "insuffisance-valvulopathies", title: "Insuffisance cardiaque", image: null, progress: 30, status: "in_progress", summaryAvailable: true, flashcardsCount: 66, videosCount: 5, qcmTotal: 80, qcmAnswered: 24, order: 1 },
    { id: "retrecissement-aortique", submoduleId: "insuffisance-valvulopathies", title: "Rétrécissement aortique", image: null, progress: 0, status: "not_started", summaryAvailable: true, flashcardsCount: 40, videosCount: 3, qcmTotal: 50, qcmAnswered: 0, order: 2 },
    { id: "insuffisance-mitrale", submoduleId: "insuffisance-valvulopathies", title: "Insuffisance mitrale", image: null, progress: 0, status: "not_started", summaryAvailable: true, flashcardsCount: 38, videosCount: 3, qcmTotal: 45, qcmAnswered: 0, order: 3 },
    { id: "endocardite-infectieuse", submoduleId: "insuffisance-valvulopathies", title: "Endocardite infectieuse", image: null, progress: 0, status: "not_started", summaryAvailable: true, flashcardsCount: 32, videosCount: 2, qcmTotal: 40, qcmAnswered: 0, order: 4 },
  ],
};

export function getSubmodulesForModule(moduleId: string): Submodule[] {
  return filterVisible("submodule", (SUBMODULES_BY_MODULE[moduleId] ?? []).slice()).sort((a, b) => a.order - b.order);
}

/** Counters always come from the merged content repository, never hardcoded. */
function withRealCounts(course: Course): Course {
  const counts = courseCounts(course.id);
  return {
    ...course,
    summaryAvailable: counts.summaries > 0,
    flashcardsCount: counts.flashcards || null,
    videosCount: counts.videos || null,
    qcmTotal: counts.qcmQuestions || null,
    qcmAnswered: counts.qcmQuestions
      ? Math.min(course.qcmAnswered ?? 0, counts.qcmQuestions)
      : null,
  };
}

export function getCoursesForSubmodule(submoduleId: string): Course[] {
  return filterVisible("course", (COURSES_BY_SUBMODULE[submoduleId] ?? []).slice())
    .sort((a, b) => a.order - b.order)
    .map(withRealCounts);
}

export function getCourseById(courseId: string): Course | null {
  for (const list of Object.values(COURSES_BY_SUBMODULE)) {
    const found = list.find((c) => c.id === courseId);
    if (found) return withRealCounts(found);
  }
  return null;
}

export function getModuleProgressFromSubmodules(moduleId: string): number {
  const subs = getSubmodulesForModule(moduleId);
  const allCourses = subs.flatMap((s) => getCoursesForSubmodule(s.id));
  if (allCourses.length === 0) return 0;
  const total = allCourses.reduce((sum, c) => sum + c.progress, 0);
  return Math.round(total / allCourses.length);
}