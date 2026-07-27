import { listQcmQuestions, listQcmSessions, publishedOnly } from "./course-repository";

export type QcmSessionType = "normal" | "rattrapage";

export type QcmSession = {
  id: string;
  courseId: string;
  type: QcmSessionType;
  year: number;
  label: string;
  order: number;
};

export type QcmProposition = {
  id: string;
  label: string;
  text: string;
  isCorrect: boolean;
};

export type QcmQuestion = {
  id: string;
  sessionId: string;
  originalNumber: string;
  type: "single" | "multiple";
  text: string;
  images: string[];
  proofImage: string | null;
  proofSource: string | null;
  propositions: QcmProposition[];
  order: number;
  /** Optional mock percentage per proposition id. */
  stats?: Record<string, number>;
};

/** Reads the SHARED course repository (seeded demo + local + overrides). */
export function getSessionsForCourse(courseId: string): QcmSession[] {
  return listQcmSessions(courseId).map((s, i) => ({
    id: s.id,
    courseId: s.courseId,
    type: s.type === "Rattrapage" ? "rattrapage" : "normal",
    year: s.year,
    label: s.label,
    order: i + 1,
  }));
}

export function getQuestionsForSession(sessionId: string): QcmQuestion[] {
  return publishedOnly(listQcmQuestions(sessionId)).map((q) => ({
    id: q.id,
    sessionId: q.sessionId,
    originalNumber: q.originalNumber,
    type: q.type,
    text: q.text,
    images: q.images,
    proofImage: q.proofImage,
    proofSource: q.proofSource,
    order: q.order,
    propositions: q.propositions.map((p) => ({
      id: p.key,
      label: p.key.toUpperCase(),
      text: p.text,
      isCorrect: p.correct,
    })),
  }));
}

export function getAllQuestionsForCourse(courseId: string): QcmQuestion[] {
  return getSessionsForCourse(courseId).flatMap((s) => getQuestionsForSession(s.id));
}

export function getQuestionById(courseId: string, questionId: string): QcmQuestion | null {
  return getAllQuestionsForCourse(courseId).find((q) => q.id === questionId) ?? null;
}

export function getSessionById(courseId: string, sessionId: string): QcmSession | null {
  return getSessionsForCourse(courseId).find((s) => s.id === sessionId) ?? null;
}

// ---------- Persistence (localStorage) ----------

export type QcmAnswerState = {
  questionId: string;
  selectedPropositionIds: string[];
  validated: boolean;
};

const ANSWERS_KEY = "medlearn:qcm-answers";
const CURSOR_KEY = "medlearn:qcm-cursor";

type AnswersMap = Record<string, QcmAnswerState>;

function readAnswers(): AnswersMap {
  if (typeof window === "undefined") return {};
  try {
    return JSON.parse(window.localStorage.getItem(ANSWERS_KEY) ?? "{}") as AnswersMap;
  } catch {
    return {};
  }
}

function writeAnswers(map: AnswersMap) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(ANSWERS_KEY, JSON.stringify(map));
}

export function getAnswerState(questionId: string): QcmAnswerState | null {
  return readAnswers()[questionId] ?? null;
}

export function saveAnswerState(state: QcmAnswerState) {
  const map = readAnswers();
  map[state.questionId] = state;
  writeAnswers(map);
}

export function resetAnswerState(questionId: string) {
  const map = readAnswers();
  delete map[questionId];
  writeAnswers(map);
}

export function resetAllAnswersForCourse(courseId: string) {
  const ids = new Set(getAllQuestionsForCourse(courseId).map((q) => q.id));
  const map = readAnswers();
  for (const id of Object.keys(map)) if (ids.has(id)) delete map[id];
  writeAnswers(map);
}

/** Real number of answered questions for a course (localStorage-backed). */
export function countAnsweredForCourse(courseId: string): number {
  const ids = getAllQuestionsForCourse(courseId).map((q) => q.id);
  const map = readAnswers();
  return ids.filter((id) => map[id]).length;
}

type CursorMap = Record<string, string>;

export function getSavedQuestionId(courseId: string): string | null {
  if (typeof window === "undefined") return null;
  try {
    const map = JSON.parse(window.localStorage.getItem(CURSOR_KEY) ?? "{}") as CursorMap;
    return map[courseId] ?? null;
  } catch {
    return null;
  }
}

/** Clears the saved cursor so the next opening starts at question 1. */
export function resetSavedQuestionId(courseId: string) {
  if (typeof window === "undefined") return;
  let map: CursorMap = {};
  try {
    map = JSON.parse(window.localStorage.getItem(CURSOR_KEY) ?? "{}");
  } catch {}
  delete map[courseId];
  window.localStorage.setItem(CURSOR_KEY, JSON.stringify(map));
}

export function saveQuestionId(courseId: string, questionId: string) {
  if (typeof window === "undefined") return;
  let map: CursorMap = {};
  try {
    map = JSON.parse(window.localStorage.getItem(CURSOR_KEY) ?? "{}");
  } catch {}
  map[courseId] = questionId;
  window.localStorage.setItem(CURSOR_KEY, JSON.stringify(map));
}