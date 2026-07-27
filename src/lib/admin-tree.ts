/**
 * Temporary local development persistence — replace with Supabase.
 *
 * Single shared content repository for the admin hierarchy.
 * It merges the seeded mock content with items created locally (localStorage)
 * so every route can resolve an item by stable id OR stable slug, whatever its origin.
 */
import {
  adminContent,
  useContentSubscribe,
  type ContentStatus,
} from "./admin-content";
import { filterVisible } from "./admin-lifecycle";
import { SEMESTERS } from "./semesters";
import { MODULES_BY_SEMESTER } from "./modules";
import { SUBMODULES_BY_MODULE, COURSES_BY_SUBMODULE } from "./courses";

export type NodeSource = "mock" | "local";

export type TreeSemester = {
  id: string;
  slug: string;
  title: string;
  code?: string;
  order: number;
  status: ContentStatus;
  source: NodeSource;
};
export type TreeModule = {
  id: string;
  slug: string;
  semesterId: string;
  title: string;
  order: number;
  status: ContentStatus;
  source: NodeSource;
  coursesCount?: number;
};
export type TreeSubmodule = {
  id: string;
  slug: string;
  semesterId: string;
  moduleId: string;
  title: string;
  description?: string;
  order: number;
  status: ContentStatus;
  source: NodeSource;
};
export type TreeCourse = {
  id: string;
  slug: string;
  semesterId: string;
  moduleId: string;
  submoduleId: string;
  title: string;
  order: number;
  status: ContentStatus;
  source: NodeSource;
};

/* ------------------------------- helpers -------------------------------- */

export function slugify(input: string): string {
  return (
    input
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 60) || "item"
  );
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

function newId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) return crypto.randomUUID();
  return `id_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 10)}`;
}

/** Match an item by its permanent id or its stable slug. */
function matches(item: { id: string; slug: string }, key: string) {
  return item.id === key || item.slug === key;
}

/* ------------------------------- listing -------------------------------- */

export function listSemesters(): TreeSemester[] {
  const mock: TreeSemester[] = SEMESTERS.map((s) => ({
    id: s.id,
    slug: s.id,
    title: s.name,
    order: s.order,
    status: "published",
    source: "mock",
  }));
  const local: TreeSemester[] = adminContent.semesters.list().map((s, i) => ({
    id: s.id,
    slug: s.slug ?? s.id,
    title: s.name,
    code: s.code,
    order: s.order ?? 1000 + i,
    status: s.status,
    source: "local",
  }));
  return filterVisible("semester", [...mock, ...local]);
}

export function listModules(semesterId: string): TreeModule[] {
  const sem = findSemester(semesterId);
  const sid = sem?.id ?? semesterId;
  const mock: TreeModule[] = (MODULES_BY_SEMESTER[sid] ?? []).map((m) => ({
    id: m.id,
    slug: m.id,
    semesterId: sid,
    title: m.title,
    order: m.order,
    status: "published",
    source: "mock",
    coursesCount: m.coursesCount,
  }));
  const local: TreeModule[] = adminContent.modules
    .list()
    .filter((m) => m.semesterId === sid)
    .map((m, i) => ({
      id: m.id,
      slug: m.slug ?? m.id,
      semesterId: m.semesterId,
      title: m.title,
      order: m.order ?? 1000 + i,
      status: m.status,
      source: "local",
    }));
  return filterVisible("module", [...mock, ...local]);
}

export function listSubmodules(semesterId: string, moduleId: string): TreeSubmodule[] {
  const mod = findModule(semesterId, moduleId);
  const mid = mod?.id ?? moduleId;
  const sid = mod?.semesterId ?? semesterId;
  const mock: TreeSubmodule[] = (SUBMODULES_BY_MODULE[mid] ?? []).map((s) => ({
    id: s.id,
    slug: s.id,
    semesterId: sid,
    moduleId: mid,
    title: s.title,
    description: s.description,
    order: s.order,
    status: "published",
    source: "mock",
  }));
  const local: TreeSubmodule[] = adminContent.submodules
    .list()
    .filter((s) => s.moduleId === mid)
    .map((s, i) => ({
      id: s.id,
      slug: s.slug ?? s.id,
      semesterId: s.semesterId ?? sid,
      moduleId: s.moduleId,
      title: s.title,
      description: s.description,
      order: s.order ?? 1000 + i,
      status: s.status,
      source: "local",
    }));
  return filterVisible("submodule", [...mock, ...local]);
}

export function listCourses(semesterId: string, moduleId: string, submoduleId: string): TreeCourse[] {
  const sub = findSubmodule(semesterId, moduleId, submoduleId);
  const subId = sub?.id ?? submoduleId;
  const mid = sub?.moduleId ?? moduleId;
  const sid = sub?.semesterId ?? semesterId;
  const mock: TreeCourse[] = (COURSES_BY_SUBMODULE[subId] ?? []).map((c) => ({
    id: c.id,
    slug: c.id,
    semesterId: sid,
    moduleId: mid,
    submoduleId: subId,
    title: c.title,
    order: c.order,
    status: "published",
    source: "mock",
  }));
  const local: TreeCourse[] = adminContent.courses
    .list()
    .filter((c) => c.submoduleId === subId)
    .map((c, i) => ({
      id: c.id,
      slug: c.slug ?? c.id,
      semesterId: c.semesterId ?? sid,
      moduleId: c.moduleId ?? mid,
      submoduleId: c.submoduleId,
      title: c.title,
      order: c.order ?? 1000 + i,
      status: c.status,
      source: "local",
    }));
  return filterVisible("course", [...mock, ...local]);
}

/* ------------------------------- lookups -------------------------------- */

export function findSemester(key: string): TreeSemester | null {
  return listSemesters().find((s) => matches(s, key)) ?? null;
}

export function findModule(semesterKey: string, key: string): TreeModule | null {
  const sem = findSemester(semesterKey);
  if (!sem) return null;
  return listModules(sem.id).find((m) => matches(m, key)) ?? null;
}

export function findSubmodule(semesterKey: string, moduleKey: string, key: string): TreeSubmodule | null {
  const mod = findModule(semesterKey, moduleKey);
  if (!mod) return null;
  return listSubmodules(mod.semesterId, mod.id).find((s) => matches(s, key)) ?? null;
}

export function findCourse(
  semesterKey: string,
  moduleKey: string,
  submoduleKey: string,
  key: string,
): TreeCourse | null {
  const sub = findSubmodule(semesterKey, moduleKey, submoduleKey);
  if (!sub) return null;
  return listCourses(sub.semesterId, sub.moduleId, sub.id).find((c) => matches(c, key)) ?? null;
}

/* ------------------------------- creation ------------------------------- */

export function createSemester(input: { name: string; code: string; order: number; status: ContentStatus }) {
  const slug = uniqueSlug(slugify(input.name || input.code), listSemesters().map((s) => s.slug));
  return adminContent.semesters.add({
    id: newId(),
    slug,
    createdAt: new Date().toISOString(),
    name: input.name,
    code: input.code,
    order: input.order,
    status: input.status,
    image: null,
  });
}

export function createModule(input: { semesterId: string; title: string; order: number; status: ContentStatus }) {
  const slug = uniqueSlug(slugify(input.title), listModules(input.semesterId).map((m) => m.slug));
  return adminContent.modules.add({
    id: newId(),
    slug,
    createdAt: new Date().toISOString(),
    semesterId: input.semesterId,
    title: input.title,
    order: input.order,
    status: input.status,
    image: null,
  });
}

export function createSubmodule(input: {
  semesterId: string;
  moduleId: string;
  title: string;
  description?: string;
  order: number;
  status: ContentStatus;
}) {
  const slug = uniqueSlug(
    slugify(input.title),
    listSubmodules(input.semesterId, input.moduleId).map((s) => s.slug),
  );
  return adminContent.submodules.add({
    id: newId(),
    slug,
    createdAt: new Date().toISOString(),
    semesterId: input.semesterId,
    moduleId: input.moduleId,
    title: input.title,
    description: input.description,
    order: input.order,
    status: input.status,
  });
}

export function createCourse(input: {
  semesterId: string;
  moduleId: string;
  submoduleId: string;
  title: string;
  order: number;
  status: ContentStatus;
}) {
  const slug = uniqueSlug(
    slugify(input.title),
    listCourses(input.semesterId, input.moduleId, input.submoduleId).map((c) => c.slug),
  );
  return adminContent.courses.add({
    id: newId(),
    slug,
    createdAt: new Date().toISOString(),
    semesterId: input.semesterId,
    moduleId: input.moduleId,
    submoduleId: input.submoduleId,
    title: input.title,
    order: input.order,
    status: input.status,
  });
}

/* --------------------------------- hooks -------------------------------- */

export function useSemesters() {
  return useContentSubscribe(() => listSemesters());
}
export function useModules(semesterId: string) {
  return useContentSubscribe(() => listModules(semesterId));
}
export function useSubmodules(semesterId: string, moduleId: string) {
  return useContentSubscribe(() => listSubmodules(semesterId, moduleId));
}
export function useCourses(semesterId: string, moduleId: string, submoduleId: string) {
  return useContentSubscribe(() => listCourses(semesterId, moduleId, submoduleId));
}
export function useSemester(key: string) {
  return useContentSubscribe(() => findSemester(key));
}
export function useModule(semesterKey: string, key: string) {
  return useContentSubscribe(() => findModule(semesterKey, key));
}
export function useSubmodule(semesterKey: string, moduleKey: string, key: string) {
  return useContentSubscribe(() => findSubmodule(semesterKey, moduleKey, key));
}
export function useCourse(semesterKey: string, moduleKey: string, submoduleKey: string, key: string) {
  return useContentSubscribe(() => findCourse(semesterKey, moduleKey, submoduleKey, key));
}
