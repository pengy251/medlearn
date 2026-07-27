/**
 * Temporary local development persistence — replace with Supabase.
 *
 * Full-exam ("examen complet") repository: merges mock exams with locally
 * created ones, resolves them by stable id OR slug, and builds the pool of
 * QCM questions available inside a module.
 */
import {
  adminContent,
  useContentSubscribe,
  type AdminExam,
  type ContentStatus,
} from "./admin-content";
import { findModule, listSubmodules, listCourses, slugify } from "./admin-tree";
import { getExamsForModule } from "./exams";
import { getSessionsForCourse, getQuestionsForSession } from "./qcm";

export type TreeExam = {
  id: string;
  slug: string;
  semesterId: string;
  moduleId: string;
  title: string;
  sessionType: "Normal" | "Rattrapage";
  year: number;
  timerMinutes: number;
  selectedQuestionIds: string[];
  questionCount: number;
  status: ContentStatus;
  createdAt?: string;
  updatedAt?: string;
  source: "mock" | "local";
};

export type PoolProposition = { id: string; label: string; text: string };

export type PoolQuestion = {
  id: string;
  originalNumber: string;
  text: string;
  type: "single" | "multiple";
  images: string[];
  propositions: PoolProposition[];
  submoduleId: string;
  submoduleTitle: string;
  courseId: string;
  courseTitle: string;
  sessionId: string;
  sessionLabel: string;
  status: ContentStatus;
};

function newId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) return crypto.randomUUID();
  return `id_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 10)}`;
}

function uniqueSlug(base: string, taken: string[]): string {
  let slug = base;
  let n = 2;
  while (taken.includes(slug)) {
    slug = `${base}-${n}`;
    n += 1;
  }
  return slug;
}

function fromLocal(e: AdminExam, fallbackSemesterId: string): TreeExam {
  const ids = e.selectedQuestionIds ?? [];
  return {
    id: e.id,
    slug: e.slug ?? e.id,
    semesterId: e.semesterId ?? fallbackSemesterId,
    moduleId: e.moduleId,
    title: e.title,
    sessionType: e.sessionType,
    year: e.year,
    timerMinutes: e.timerMinutes,
    selectedQuestionIds: ids,
    questionCount: ids.length,
    status: e.status,
    createdAt: e.createdAt,
    updatedAt: e.updatedAt,
    source: "local",
  };
}

/* -------------------------------- listing -------------------------------- */

export function listExams(semesterKey: string, moduleKey: string): TreeExam[] {
  const mod = findModule(semesterKey, moduleKey);
  if (!mod) return [];
  const mock: TreeExam[] = getExamsForModule(mod.id).map((e) => ({
    id: e.id,
    slug: e.id,
    semesterId: mod.semesterId,
    moduleId: mod.id,
    title: e.title,
    sessionType: e.sessionType === "rattrapage" ? "Rattrapage" : "Normal",
    year: e.year,
    timerMinutes: e.durationMinutes,
    selectedQuestionIds: e.questions.map((q) => q.id),
    questionCount: e.questionsCount,
    status: "published",
    source: "mock",
  }));
  const local = adminContent.exams
    .list(mod.id)
    .map((e) => fromLocal(e, mod.semesterId));
  return [...mock, ...local];
}

export function findExam(semesterKey: string, moduleKey: string, key: string): TreeExam | null {
  return listExams(semesterKey, moduleKey).find((e) => e.id === key || e.slug === key) ?? null;
}

/* ------------------------------- mutations ------------------------------- */

export function createExam(input: {
  semesterId: string;
  moduleId: string;
  title: string;
  sessionType: "Normal" | "Rattrapage";
  year: number;
  timerMinutes: number;
  status: ContentStatus;
}): AdminExam {
  const taken = listExams(input.semesterId, input.moduleId).map((e) => e.slug);
  const slug = uniqueSlug(slugify(input.title), taken);
  const now = new Date().toISOString();
  return adminContent.exams.add({
    id: newId(),
    slug,
    semesterId: input.semesterId,
    moduleId: input.moduleId,
    title: input.title,
    sessionType: input.sessionType,
    year: input.year,
    questionCount: 0,
    timerMinutes: input.timerMinutes,
    selectedQuestionIds: [],
    status: input.status,
    createdAt: now,
    updatedAt: now,
  });
}

export function updateExam(examId: string, patch: Partial<AdminExam>) {
  adminContent.exams.update(examId, patch);
}

export function duplicateExam(exam: TreeExam): AdminExam {
  const taken = listExams(exam.semesterId, exam.moduleId).map((e) => e.slug);
  const title = `${exam.title} (copie)`;
  const now = new Date().toISOString();
  return adminContent.exams.add({
    id: newId(),
    slug: uniqueSlug(slugify(title), taken),
    semesterId: exam.semesterId,
    moduleId: exam.moduleId,
    title,
    sessionType: exam.sessionType,
    year: exam.year,
    questionCount: exam.selectedQuestionIds.length,
    timerMinutes: exam.timerMinutes,
    selectedQuestionIds: [...exam.selectedQuestionIds],
    status: "draft",
    createdAt: now,
    updatedAt: now,
  });
}

export function deleteExam(examId: string) {
  adminContent.exams.remove(examId);
}

/* ----------------------------- question pool ----------------------------- */

export function listModuleQuestions(semesterKey: string, moduleKey: string): PoolQuestion[] {
  const mod = findModule(semesterKey, moduleKey);
  if (!mod) return [];
  const out: PoolQuestion[] = [];

  for (const sub of listSubmodules(mod.semesterId, mod.id)) {
    for (const course of listCourses(mod.semesterId, mod.id, sub.id)) {
      // Mock sessions/questions
      for (const s of getSessionsForCourse(course.id)) {
        for (const q of getQuestionsForSession(s.id)) {
          out.push({
            id: q.id,
            originalNumber: q.originalNumber,
            text: q.text,
            type: q.type,
            images: q.images ?? [],
            propositions: q.propositions.map((p) => ({ id: p.id, label: p.label, text: p.text })),
            submoduleId: sub.id,
            submoduleTitle: sub.title,
            courseId: course.id,
            courseTitle: course.title,
            sessionId: s.id,
            sessionLabel: s.label,
            status: "published",
          });
        }
      }
      // Locally created sessions/questions
      for (const s of adminContent.qcmSessions.list(course.id)) {
        for (const q of adminContent.qcmQuestions.list(s.id)) {
          out.push({
            id: q.id,
            originalNumber: q.originalNumber,
            text: q.text,
            type: q.type,
            images: q.imageName ? [q.imageName] : [],
            propositions: q.propositions.map((p) => ({ id: p.key, label: p.key.toUpperCase(), text: p.text })),
            submoduleId: sub.id,
            submoduleTitle: sub.title,
            courseId: course.id,
            courseTitle: course.title,
            sessionId: s.id,
            sessionLabel: s.label,
            status: q.status,
          });
        }
      }
    }
  }
  return out;
}

/* --------------------------------- hooks --------------------------------- */

export function useExams(semesterKey: string, moduleKey: string) {
  return useContentSubscribe(() => listExams(semesterKey, moduleKey));
}
export function useExam(semesterKey: string, moduleKey: string, key: string) {
  return useContentSubscribe(() => findExam(semesterKey, moduleKey, key));
}
export function useModuleQuestions(semesterKey: string, moduleKey: string) {
  return useContentSubscribe(() => listModuleQuestions(semesterKey, moduleKey));
}
