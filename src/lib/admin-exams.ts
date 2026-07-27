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
  type AdminExamQuestion,
  type ContentStatus,
} from "./admin-content";
import { filterVisible } from "./admin-lifecycle";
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
  /** Where the question comes from — admin-only information. */
  source?: "course" | "exam_only";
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
  return filterVisible("exam", [...mock, ...local]);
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
  const seen = new Set<string>();

  const push = (q: PoolQuestion) => {
    if (seen.has(q.id)) return;
    if (filterVisible("qcm_question", [{ id: q.id }]).length === 0) return;
    seen.add(q.id);
    out.push(q);
  };

  const subs = listSubmodules(mod.semesterId, mod.id);
  // Course context for the relationship-based fallback below.
  const courseCtx = new Map<string, { subId: string; subTitle: string; title: string }>();

  for (const sub of subs) {
    for (const course of listCourses(mod.semesterId, mod.id, sub.id)) {
      courseCtx.set(course.id, { subId: sub.id, subTitle: sub.title, title: course.title });
      // Mock sessions/questions
      for (const s of getSessionsForCourse(course.id)) {
        for (const q of getQuestionsForSession(s.id)) {
          push({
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
          push({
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

  // Relationship-based fallback: local questions that declare this module
  // explicitly (question → sessionId → courseId → submoduleId → moduleId).
  const sessionsById = new Map(adminContent.qcmSessions.all().map((s) => [s.id, s]));
  for (const q of adminContent.qcmQuestions.all()) {
    if (seen.has(q.id)) continue;
    const session = sessionsById.get(q.sessionId);
    const courseId = q.courseId ?? session?.courseId ?? "";
    const ctx = courseCtx.get(courseId);
    const belongs =
      q.moduleId === mod.id || session?.moduleId === mod.id || (ctx !== undefined && courseId !== "");
    if (!belongs) continue;
    const subId = ctx?.subId ?? q.submoduleId ?? session?.submoduleId ?? "";
    push({
      id: q.id,
      originalNumber: q.originalNumber,
      text: q.text,
      type: q.type,
      images: q.imageName ? [q.imageName] : [],
      propositions: q.propositions.map((p) => ({ id: p.key, label: p.key.toUpperCase(), text: p.text })),
      submoduleId: subId,
      submoduleTitle: ctx?.subTitle ?? subs.find((s) => s.id === subId)?.title ?? "Sous-module",
      courseId,
      courseTitle: ctx?.title ?? "Cours",
      sessionId: q.sessionId,
      sessionLabel: session?.label ?? "Session",
      status: q.status,
    });
  }

  return out;
}

/** What already exists in the module — drives the empty-state guidance. */
export type ModuleQcmStatus = {
  submodule: { id: string; slug: string; title: string } | null;
  course: { id: string; slug: string; title: string; submoduleSlug: string } | null;
  hasSession: boolean;
};

export function getModuleQcmStatus(semesterKey: string, moduleKey: string): ModuleQcmStatus {
  const mod = findModule(semesterKey, moduleKey);
  if (!mod) return { submodule: null, course: null, hasSession: false };
  const subs = listSubmodules(mod.semesterId, mod.id);
  const firstSub = subs[0] ?? null;

  let course: ModuleQcmStatus["course"] = null;
  let hasSession = false;
  for (const sub of subs) {
    for (const c of listCourses(mod.semesterId, mod.id, sub.id)) {
      const sessions = [...getSessionsForCourse(c.id), ...adminContent.qcmSessions.list(c.id)];
      if (!course) course = { id: c.id, slug: c.slug, title: c.title, submoduleSlug: sub.slug };
      if (sessions.length > 0) {
        hasSession = true;
        course = { id: c.id, slug: c.slug, title: c.title, submoduleSlug: sub.slug };
        break;
      }
    }
    if (hasSession) break;
  }

  return {
    submodule: firstSub ? { id: firstSub.id, slug: firstSub.slug, title: firstSub.title } : null,
    course,
    hasSession,
  };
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
export function useModuleQcmStatus(semesterKey: string, moduleKey: string) {
  return useContentSubscribe(() => getModuleQcmStatus(semesterKey, moduleKey));
}

/* --------------------------- exam-only questions -------------------------- */

/** Convert an exam-only question into the shared display shape. */
export function examQuestionToPool(q: AdminExamQuestion): PoolQuestion {
  return {
    id: q.id,
    originalNumber: q.originalNumber,
    text: q.text,
    type: q.type,
    images: q.image ? [q.image] : [],
    propositions: q.propositions.map((p) => ({ id: p.key, label: p.key.toUpperCase(), text: p.text })),
    submoduleId: "",
    submoduleTitle: "",
    courseId: "",
    courseTitle: "",
    sessionId: "",
    sessionLabel: "",
    status: q.status,
    source: "exam_only",
  };
}

export function listExamOnlyQuestions(examId: string): AdminExamQuestion[] {
  return adminContent.examQuestions.list(examId);
}

export type ExamQuestionInput = {
  originalNumber: string;
  text: string;
  type: "single" | "multiple";
  propositions: { key: string; text: string; correct: boolean }[];
  image?: string | null;
  explanation?: string;
  proofSource?: string;
  proofImage?: string;
  status: ContentStatus;
};

export function createExamQuestion(
  exam: TreeExam,
  input: ExamQuestionInput,
  order: number,
): AdminExamQuestion {
  return adminContent.examQuestions.add({
    examId: exam.id,
    semesterId: exam.semesterId,
    moduleId: exam.moduleId,
    originalNumber: input.originalNumber,
    text: input.text,
    type: input.type,
    propositions: input.propositions,
    correctAnswers: input.propositions.filter((p) => p.correct).map((p) => p.key),
    image: input.image ?? null,
    explanation: input.explanation,
    proofSource: input.proofSource,
    proofImage: input.proofImage,
    order,
    status: input.status,
  });
}

export function updateExamQuestion(qid: string, input: ExamQuestionInput) {
  adminContent.examQuestions.update(qid, {
    ...input,
    image: input.image ?? null,
    correctAnswers: input.propositions.filter((p) => p.correct).map((p) => p.key),
  });
}

export function duplicateExamQuestion(qid: string): AdminExamQuestion | null {
  const src = adminContent.examQuestions.get(qid);
  if (!src) return null;
  const siblings = adminContent.examQuestions.list(src.examId);
  return adminContent.examQuestions.add({
    examId: src.examId,
    semesterId: src.semesterId,
    moduleId: src.moduleId,
    originalNumber: `${src.originalNumber} (copie)`,
    text: src.text,
    type: src.type,
    propositions: src.propositions.map((p) => ({ ...p })),
    correctAnswers: [...src.correctAnswers],
    image: src.image ?? null,
    explanation: src.explanation,
    proofSource: src.proofSource,
    proofImage: src.proofImage,
    order: siblings.length + 1,
    status: src.status,
  });
}

/** Permanently deletes an exam-only question (the archive copy included). */
export function deleteExamQuestion(qid: string) {
  adminContent.examQuestions.remove(qid);
}

export function deleteExamOnlyQuestionsOf(examId: string) {
  adminContent.examQuestions.removeByExam(examId);
}

/**
 * Copies an exam-only question into a course QCM session.
 * The original exam-only question is preserved untouched.
 */
export function copyExamQuestionToCourse(
  q: AdminExamQuestion,
  target: { semesterId?: string; moduleId?: string; submoduleId: string; courseId: string; sessionId: string },
) {
  const siblings = adminContent.qcmQuestions.list(target.sessionId);
  return adminContent.qcmQuestions.add({
    semesterId: target.semesterId,
    moduleId: target.moduleId,
    submoduleId: target.submoduleId,
    courseId: target.courseId,
    sessionId: target.sessionId,
    originalNumber: q.originalNumber || `Q${siblings.length + 1}`,
    text: q.text,
    type: q.type,
    propositions: q.propositions.map((p) => ({ ...p })),
    correctAnswers: [...q.correctAnswers],
    proofSource: q.proofSource,
    proofImage: q.proofImage,
    imageName: q.image ?? undefined,
    order: siblings.length + 1,
    status: q.status,
  });
}

export function useExamOnlyQuestions(examId: string) {
  return useContentSubscribe(() => listExamOnlyQuestions(examId));
}
