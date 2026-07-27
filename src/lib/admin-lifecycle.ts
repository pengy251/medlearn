/**
 * Temporary local development persistence — replace with Supabase.
 *
 * Delete / archive lifecycle shared by EVERY admin content type.
 *
 * Locally created items live in `adminContent` (localStorage) and can really be
 * removed. Seeded demo items are read-only constants, so their removal is
 * recorded as a persistent "tombstone" here: they stay out of every listing
 * until the demo data is reset.
 */
import { notifyContentChanged, useContentSubscribe } from "./admin-content";

export type LifecycleType =
  | "semester"
  | "module"
  | "submodule"
  | "course"
  | "exam"
  | "exam_question"
  | "qcm_session"
  | "qcm_question"
  | "summary"
  | "flashcard"
  | "video"
  | "ebook"
  | "formation";

export const TYPE_LABELS: Record<LifecycleType, string> = {
  semester: "Semestre",
  module: "Module",
  submodule: "Sous-module",
  course: "Cours",
  exam: "Examen complet",
  exam_question: "Question d'examen",
  qcm_session: "Session QCM",
  qcm_question: "Question QCM",
  summary: "Résumé PDF",
  flashcard: "Flashcards",
  video: "Vidéo",
  ebook: "E-book",
  formation: "Formation",
};

/** Types that require typing the exact title before permanent deletion. */
export const HIGH_RISK_TYPES: LifecycleType[] = ["semester", "module", "formation"];

export type LifecycleState = "archived" | "deleted";

export type LifecycleEntry = {
  key: string;
  type: LifecycleType;
  id: string;
  title: string;
  state: LifecycleState;
  /** Where the item comes from — a "mock" item can only be tombstoned. */
  source: "mock" | "local";
  /** Human readable breadcrumb, shown in the archives screen. */
  path?: string;
  at: string;
};

const KEY = "medlearn:admin:lifecycle";

function readAll(): Record<string, LifecycleEntry> {
  if (typeof window === "undefined") return {};
  try {
    return JSON.parse(window.localStorage.getItem(KEY) ?? "{}") as Record<string, LifecycleEntry>;
  } catch {
    return {};
  }
}

function writeAll(map: Record<string, LifecycleEntry>) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(KEY, JSON.stringify(map));
  notifyContentChanged();
}

function keyOf(type: LifecycleType, id: string) {
  return `${type}:${id}`;
}

/* ------------------------------- queries -------------------------------- */

export function getLifecycle(type: LifecycleType, id: string): LifecycleEntry | null {
  return readAll()[keyOf(type, id)] ?? null;
}

export function isArchived(type: LifecycleType, id: string): boolean {
  return getLifecycle(type, id)?.state === "archived";
}

export function isDeleted(type: LifecycleType, id: string): boolean {
  return getLifecycle(type, id)?.state === "deleted";
}

/** Hidden from students AND from the regular admin listings. */
export function isHidden(type: LifecycleType, id: string): boolean {
  return getLifecycle(type, id) !== null;
}

export function filterVisible<T extends { id: string }>(type: LifecycleType, items: T[]): T[] {
  const map = readAll();
  return items.filter((i) => !map[keyOf(type, i.id)]);
}

export function listArchived(): LifecycleEntry[] {
  return Object.values(readAll())
    .filter((e) => e.state === "archived")
    .sort((a, b) => (a.at < b.at ? 1 : -1));
}

export function listTombstones(): LifecycleEntry[] {
  return Object.values(readAll())
    .filter((e) => e.state === "deleted")
    .sort((a, b) => (a.at < b.at ? 1 : -1));
}

/* ------------------------------ mutations ------------------------------- */

export type LifecycleTarget = {
  type: LifecycleType;
  id: string;
  title: string;
  source: "mock" | "local";
  path?: string;
};

export function archiveItem(target: LifecycleTarget) {
  const map = readAll();
  map[keyOf(target.type, target.id)] = {
    key: keyOf(target.type, target.id),
    type: target.type,
    id: target.id,
    title: target.title,
    state: "archived",
    source: target.source,
    path: target.path,
    at: new Date().toISOString(),
  };
  writeAll(map);
}

export function restoreItem(type: LifecycleType, id: string) {
  const map = readAll();
  delete map[keyOf(type, id)];
  writeAll(map);
}

/**
 * Permanently deletes an item.
 * `removeLocal` is the concrete store removal for locally created items;
 * seeded demo items only get a tombstone so they don't come back on refresh.
 */
export function deleteItem(target: LifecycleTarget, removeLocal?: () => void) {
  if (target.source === "local") {
    removeLocal?.();
    const map = readAll();
    delete map[keyOf(target.type, target.id)];
    writeAll(map);
    return;
  }
  const map = readAll();
  map[keyOf(target.type, target.id)] = {
    key: keyOf(target.type, target.id),
    type: target.type,
    id: target.id,
    title: target.title,
    state: "deleted",
    source: "mock",
    path: target.path,
    at: new Date().toISOString(),
  };
  writeAll(map);
}

/** Development-only: forget every archive/tombstone. */
export function resetLifecycle() {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(KEY);
  notifyContentChanged();
}

/* --------------------------------- hooks -------------------------------- */

export function useArchived() {
  return useContentSubscribe(() => listArchived());
}
export function useTombstones() {
  return useContentSubscribe(() => listTombstones());
}
