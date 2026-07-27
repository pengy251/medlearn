import { listFlashcards, publishedOnly } from "./course-repository";

export type Flashcard = {
  id: string;
  courseId: string;
  question: string;
  answer: string;
  order: number;
};


/** Reads the SHARED course repository (seeded demo + local + overrides). */
export function getFlashcardsForCourse(courseId: string): Flashcard[] {
  return publishedOnly(listFlashcards(courseId)).map((f) => ({
    id: f.id,
    courseId: f.courseId,
    question: f.question,
    answer: f.answer,
    order: f.order,
  }));
}

const INDEX_KEY = "medlearn:flashcards-index";
const VIEWED_KEY = "medlearn:flashcards-viewed";

function readJson<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    return JSON.parse(window.localStorage.getItem(key) ?? "null") ?? fallback;
  } catch {
    return fallback;
  }
}

function writeJson(key: string, value: unknown) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(key, JSON.stringify(value));
}

export function getSavedIndex(courseId: string): number {
  const map = readJson<Record<string, number>>(INDEX_KEY, {});
  return map[courseId] ?? 0;
}

export function saveIndex(courseId: string, index: number) {
  const map = readJson<Record<string, number>>(INDEX_KEY, {});
  map[courseId] = index;
  writeJson(INDEX_KEY, map);
}

export function getViewedIds(courseId: string): string[] {
  const map = readJson<Record<string, string[]>>(VIEWED_KEY, {});
  return map[courseId] ?? [];
}

export function markViewed(courseId: string, cardId: string) {
  const map = readJson<Record<string, string[]>>(VIEWED_KEY, {});
  const set = new Set(map[courseId] ?? []);
  set.add(cardId);
  map[courseId] = Array.from(set);
  writeJson(VIEWED_KEY, map);
}