import type { QcmAnswerState } from "./qcm";
import type { QcmStorage } from "@/components/course/QcmView";

// Temporary local development persistence — replace with Supabase.
const ANSWERS_KEY = "medlearn:exam-answers";
const CURSOR_KEY = "medlearn:exam-cursor";

type ExamAnswersMap = Record<string, Record<string, QcmAnswerState>>;
type CursorMap = Record<string, string>;

function readAnswers(): ExamAnswersMap {
  if (typeof window === "undefined") return {};
  try {
    return JSON.parse(window.localStorage.getItem(ANSWERS_KEY) ?? "{}") as ExamAnswersMap;
  } catch {
    return {};
  }
}

function writeAnswers(map: ExamAnswersMap) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(ANSWERS_KEY, JSON.stringify(map));
}

/** Exam progress is kept apart from course-QCM progress, even for shared questions. */
export function createExamStorage(examId: string): QcmStorage {
  return {
    getAnswer: (questionId) => readAnswers()[examId]?.[questionId] ?? null,
    saveAnswer: (state) => {
      const map = readAnswers();
      map[examId] = { ...(map[examId] ?? {}), [state.questionId]: state };
      writeAnswers(map);
    },
    resetAnswer: (questionId) => {
      const map = readAnswers();
      if (!map[examId]) return;
      delete map[examId][questionId];
      writeAnswers(map);
    },
  };
}

export function countExamAnswered(examId: string): number {
  return Object.keys(readAnswers()[examId] ?? {}).length;
}

function readCursors(): CursorMap {
  if (typeof window === "undefined") return {};
  try {
    return JSON.parse(window.localStorage.getItem(CURSOR_KEY) ?? "{}") as CursorMap;
  } catch {
    return {};
  }
}

export function getExamCursor(examId: string): string | null {
  return readCursors()[examId] ?? null;
}

export function saveExamCursor(examId: string, questionId: string) {
  if (typeof window === "undefined") return;
  const map = readCursors();
  map[examId] = questionId;
  window.localStorage.setItem(CURSOR_KEY, JSON.stringify(map));
}

/** Clears every saved answer and the saved cursor for one exam. */
export function resetExamProgress(examId: string) {
  if (typeof window === "undefined") return;
  const answers = readAnswers();
  delete answers[examId];
  writeAnswers(answers);
  const cursors = readCursors();
  delete cursors[examId];
  window.localStorage.setItem(CURSOR_KEY, JSON.stringify(cursors));
}
