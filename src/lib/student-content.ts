/**
 * Temporary local development persistence — replace with Supabase.
 *
 * STUDENT-FACING ADAPTERS over the ONE shared hierarchy repository
 * (`admin-tree.ts`) and the shared course/exam repositories.
 *
 * There is exactly one hierarchy: semesters → modules → sub-modules → courses.
 * The admin interface reads it raw (drafts included); the student interface
 * reads it through the adapters below, which:
 *   - keep only `status === "published"` items,
 *   - inherit the archive / delete tombstones already applied by `admin-tree`,
 *   - add the presentation fields students need (progress, access state),
 *   - default new content to progress 0 / "not_started" so freshly created
 *     content never disappears just because it has no progress record.
 */
import {
  adminContent,
  useContentSubscribe,
  type ContentStatus,
} from "./admin-content";
import {
  findCourse as treeFindCourse,
  findModule as treeFindModule,
  findSemester as treeFindSemester,
  findSubmodule as treeFindSubmodule,
  listCourses as treeListCourses,
  listModules as treeListModules,
  listSemesters as treeListSemesters,
  listSubmodules as treeListSubmodules,
  type TreeCourse,
  type TreeModule,
  type TreeSemester,
  type TreeSubmodule,
} from "./admin-tree";
import { listExams, type TreeExam } from "./admin-exams";
import { courseCounts, findQcmQuestion } from "./course-repository";
import { countAnsweredForCourse } from "./qcm";
import { getExam as getMockExam, type Exam } from "./exams";
import { MODULES_BY_SEMESTER, type Module } from "./modules";
import { COURSES_BY_SUBMODULE, type Course, type Submodule } from "./courses";
import type { QcmQuestion } from "./qcm";
import {
  MOCK_USER_SEMESTERS,
  type Semester,
  type SemesterAccessState,
} from "./semesters";

/* ------------------------------ visibility -------------------------------- */

function isPublished(item: { status: ContentStatus }) {
  return item.status === "published";
}

/* -------------------------------- access ---------------------------------- */

/**
 * Temporary access resolution. Content identity always comes from the shared
 * repository; only the access/progress overlay is still mocked.
 * Anything not explicitly activated stays locked.
 */
export function resolveStudentAccess(semesterId: string): SemesterAccessState {
  const override = MOCK_USER_SEMESTERS[semesterId];
  return (override?.accessState as SemesterAccessState) ?? "logged_in_locked";
}

export function resolveSemesterProgress(semesterId: string): number {
  return MOCK_USER_SEMESTERS[semesterId]?.progress ?? 0;
}

/* ------------------------------- adapters --------------------------------- */

export function toStudentSemester(item: TreeSemester): Semester {
  // Counter comes from the shared hierarchy, never from static demo data.
  const modulesCount = treeListModules(item.id).filter(isPublished).length;
  return {
    id: item.id,
    name: item.title,
    order: item.order,
    image: null,
    modulesCount,
    coursesCount: null,
    accessState: resolveStudentAccess(item.id),
    progress: resolveSemesterProgress(item.id),
  };
}

export function toStudentModule(item: TreeModule): Module {
  const mock = (MODULES_BY_SEMESTER[item.semesterId] ?? []).find((m) => m.id === item.id);
  const coursesCount = treeListSubmodules(item.semesterId, item.id).reduce(
    (n, s) => n + treeListCourses(item.semesterId, item.id, s.id).filter(isPublished).length,
    0,
  );
  return {
    id: item.id,
    semesterId: item.semesterId,
    title: item.title,
    image: null,
    coursesCount,
    progress: mock?.progress ?? 0,
    status: mock?.status ?? "not_started",
    order: item.order,
  };
}

export function toStudentSubmodule(item: TreeSubmodule): Submodule {
  return {
    id: item.id,
    moduleId: item.moduleId,
    title: item.title,
    description: item.description,
    order: item.order,
  };
}

export function toStudentCourse(item: TreeCourse): Course {
  const mock = (COURSES_BY_SUBMODULE[item.submoduleId] ?? []).find((c) => c.id === item.id);
  const counts = courseCounts(item.id);
  return {
    id: item.id,
    submoduleId: item.submoduleId,
    title: item.title,
    image: mock?.image ?? null,
    // New content has no progress record yet — sensible defaults, never hidden.
    progress: mock?.progress ?? 0,
    status: mock?.status ?? "not_started",
    summaryAvailable: counts.summaries > 0,
    flashcardsCount: counts.flashcards || null,
    videosCount: counts.videos || null,
    qcmTotal: counts.qcmQuestions || null,
    // Answered count is the REAL local progress, so resets are visible at once.
    qcmAnswered: counts.qcmQuestions
      ? Math.min(countAnsweredForCourse(item.id), counts.qcmQuestions)
      : null,
    order: item.order,
  };
}

/* -------------------------------- listing --------------------------------- */

export function getStudentSemesters(): Semester[] {
  return treeListSemesters()
    .filter(isPublished)
    .sort((a, b) => a.order - b.order)
    .map(toStudentSemester);
}

export function getStudentSemester(key: string): Semester | null {
  const item = treeFindSemester(key);
  if (!item || !isPublished(item)) return null;
  return toStudentSemester(item);
}

export function getStudentModules(semesterKey: string): Module[] {
  const sem = treeFindSemester(semesterKey);
  if (!sem || !isPublished(sem)) return [];
  return treeListModules(sem.id)
    .filter(isPublished)
    .sort((a, b) => a.order - b.order)
    .map(toStudentModule);
}

export function getStudentModule(semesterKey: string, key: string): Module | null {
  const item = treeFindModule(semesterKey, key);
  if (!item || !isPublished(item)) return null;
  return toStudentModule(item);
}

export function getStudentSubmodules(semesterKey: string, moduleKey: string): Submodule[] {
  const mod = treeFindModule(semesterKey, moduleKey);
  if (!mod || !isPublished(mod)) return [];
  return treeListSubmodules(mod.semesterId, mod.id)
    .filter(isPublished)
    .sort((a, b) => a.order - b.order)
    .map(toStudentSubmodule);
}

export function getStudentCourses(
  semesterKey: string,
  moduleKey: string,
  submoduleKey: string,
): Course[] {
  const sub = treeFindSubmodule(semesterKey, moduleKey, submoduleKey);
  if (!sub || !isPublished(sub)) return [];
  return treeListCourses(sub.semesterId, sub.moduleId, sub.id)
    .filter(isPublished)
    .sort((a, b) => a.order - b.order)
    .map(toStudentCourse);
}

export function getStudentCourse(
  semesterKey: string,
  moduleKey: string,
  submoduleKey: string,
  key: string,
): Course | null {
  const item = treeFindCourse(semesterKey, moduleKey, submoduleKey, key);
  if (!item || !isPublished(item)) return null;
  return toStudentCourse(item);
}

/** Sections of a module: sub-modules with their published courses. */
export function getStudentSections(semesterKey: string, moduleKey: string) {
  return getStudentSubmodules(semesterKey, moduleKey).map((submodule) => ({
    submodule,
    courses: getStudentCourses(semesterKey, moduleKey, submodule.id),
  }));
}

export function getStudentModuleProgress(semesterKey: string, moduleKey: string): number {
  const courses = getStudentSections(semesterKey, moduleKey).flatMap((s) => s.courses);
  if (courses.length === 0) return 0;
  return Math.round(courses.reduce((sum, c) => sum + c.progress, 0) / courses.length);
}

/**
 * Resolve a course from the shared hierarchy using only semester + module,
 * because student course routes don't carry the sub-module id.
 */
export function findStudentCourseInModule(
  semesterKey: string,
  moduleKey: string,
  courseKey: string,
): Course | null {
  for (const section of getStudentSections(semesterKey, moduleKey)) {
    const found = section.courses.find((c) => c.id === courseKey);
    if (found) return found;
  }
  return null;
}

/* --------------------------------- exams ---------------------------------- */

function toStudentQuestion(
  q: NonNullable<ReturnType<typeof findQcmQuestion>>,
  order: number,
): QcmQuestion {
  return {
    id: q.id,
    sessionId: q.sessionId,
    originalNumber: q.originalNumber,
    type: q.type,
    text: q.text,
    images: q.images,
    proofImage: q.proofImage,
    proofSource: q.proofSource,
    order,
    propositions: q.propositions.map((p) => ({
      id: p.key,
      label: p.key.toUpperCase(),
      text: p.text,
      isCorrect: p.correct,
    })),
  };
}

/** Course questions + exam-only questions of a locally created exam. */
function buildLocalExamQuestions(exam: TreeExam): QcmQuestion[] {
  const out: QcmQuestion[] = [];

  for (const id of exam.selectedQuestionIds) {
    const q = findQcmQuestion(id);
    if (!q || q.status !== "published") continue;
    out.push(toStudentQuestion(q, out.length + 1));
  }

  for (const q of adminContent.examQuestions.list(exam.id)) {
    if (q.status !== "published") continue;
    out.push({
      id: q.id,
      sessionId: exam.id,
      originalNumber: q.originalNumber,
      type: q.type,
      text: q.text,
      images: q.image ? [q.image] : [],
      proofImage: q.proofImage ?? null,
      proofSource: q.proofSource ?? null,
      order: out.length + 1,
      propositions: q.propositions.map((p) => ({
        id: p.key,
        label: p.key.toUpperCase(),
        text: p.text,
        isCorrect: p.correct,
      })),
    });
  }

  return out;
}

function toStudentExam(exam: TreeExam): Exam | null {
  if (exam.source === "mock") {
    // Seeded demo exam: its generated questions stay untouched.
    const mock = getMockExam(exam.moduleId, exam.id);
    if (!mock) return null;
    return mock;
  }
  const questions = buildLocalExamQuestions(exam);
  return {
    id: exam.slug || exam.id,
    moduleId: exam.moduleId,
    title: exam.title,
    year: exam.year,
    sessionType: exam.sessionType === "Rattrapage" ? "rattrapage" : "normale",
    questionsCount: questions.length,
    durationMinutes: exam.timerMinutes,
    questions,
  };
}

/** Published exams of a module, seeded and locally created alike. */
export function getStudentExams(semesterKey: string, moduleKey: string): Exam[] {
  const mod = treeFindModule(semesterKey, moduleKey);
  if (!mod || !isPublished(mod)) return [];
  return listExams(mod.semesterId, mod.id)
    .filter(isPublished)
    .map(toStudentExam)
    .filter((e): e is Exam => e !== null);
}

export function getStudentExam(
  semesterKey: string,
  moduleKey: string,
  examKey: string,
): Exam | null {
  const mod = treeFindModule(semesterKey, moduleKey);
  if (!mod || !isPublished(mod)) return null;
  const tree = listExams(mod.semesterId, mod.id).find(
    (e) => isPublished(e) && (e.id === examKey || e.slug === examKey),
  );
  return tree ? toStudentExam(tree) : null;
}

/* --------------------------------- hooks ---------------------------------- */

export function useStudentSemesters() {
  return useContentSubscribe(() => getStudentSemesters());
}
export function useStudentSemester(key: string) {
  return useContentSubscribe(() => getStudentSemester(key));
}
export function useStudentModules(semesterKey: string) {
  return useContentSubscribe(() => getStudentModules(semesterKey));
}
export function useStudentModule(semesterKey: string, key: string) {
  return useContentSubscribe(() => getStudentModule(semesterKey, key));
}
export function useStudentSections(semesterKey: string, moduleKey: string) {
  return useContentSubscribe(() => getStudentSections(semesterKey, moduleKey));
}
export function useStudentExams(semesterKey: string, moduleKey: string) {
  return useContentSubscribe(() => getStudentExams(semesterKey, moduleKey));
}
export function useStudentExam(semesterKey: string, moduleKey: string, examKey: string) {
  return useContentSubscribe(() => getStudentExam(semesterKey, moduleKey, examKey));
}
