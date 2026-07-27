import { filterVisible } from "./admin-lifecycle";

export type SemesterAccessState =
  | "visitor_locked"
  | "logged_in_locked"
  | "unlocked_not_started"
  | "unlocked_in_progress"
  | "unlocked_completed";

export type Semester = {
  id: string;
  name: string;
  order: number;
  image: string | null;
  modulesCount: number | null;
  coursesCount: number | null;
  accessState: SemesterAccessState;
  progress?: number;
};

export const SEMESTERS: Semester[] = Array.from({ length: 10 }, (_, i) => {
  const order = i + 1;
  return {
    id: `s${order}`,
    name: `Semestre ${order}`,
    order,
    image: null,
    modulesCount: null,
    coursesCount: null,
    accessState: "visitor_locked",
  } satisfies Semester;
});

/** Mock user-owned semesters (temporary, replaced by real data later). */
export const MOCK_USER_SEMESTERS: Record<string, Partial<Semester>> = {
  s5: { accessState: "unlocked_in_progress", progress: 72 },
  s6: { accessState: "unlocked_not_started", progress: 0 },
};

export function applyUserAccess(base: Semester[]): Semester[] {
  return filterVisible("semester", base).map((s) => {
    const override = MOCK_USER_SEMESTERS[s.id];
    if (!override) return { ...s, accessState: "logged_in_locked" };
    return { ...s, ...override };
  });
}

export function isUnlocked(s: Semester): boolean {
  return (
    s.accessState === "unlocked_not_started" ||
    s.accessState === "unlocked_in_progress" ||
    s.accessState === "unlocked_completed"
  );
}