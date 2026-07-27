import { filterVisible } from "./admin-lifecycle";

export type ModuleStatus = "not_started" | "in_progress" | "completed";

export type Module = {
  id: string;
  semesterId: string;
  title: string;
  image: string | null;
  coursesCount: number;
  progress: number;
  status: ModuleStatus;
  order: number;
};

/** Temporary mock modules per semester. Replaced by real data later. */
export const MODULES_BY_SEMESTER: Record<string, Module[]> = {
  s5: [
    { id: "cardiologie", semesterId: "s5", title: "Cardiologie", image: null, coursesCount: 24, progress: 58, status: "in_progress", order: 1 },
    { id: "pneumologie", semesterId: "s5", title: "Pneumologie", image: null, coursesCount: 18, progress: 100, status: "completed", order: 2 },
    { id: "nephrologie", semesterId: "s5", title: "Néphrologie", image: null, coursesCount: 16, progress: 30, status: "in_progress", order: 3 },
    { id: "hematologie", semesterId: "s5", title: "Hématologie", image: null, coursesCount: 14, progress: 0, status: "not_started", order: 4 },
    { id: "endocrinologie", semesterId: "s5", title: "Endocrinologie", image: null, coursesCount: 20, progress: 0, status: "not_started", order: 5 },
  ],
  s6: [
    { id: "gastro", semesterId: "s6", title: "Gastro-entérologie", image: null, coursesCount: 22, progress: 0, status: "not_started", order: 1 },
    { id: "neurologie", semesterId: "s6", title: "Neurologie", image: null, coursesCount: 26, progress: 0, status: "not_started", order: 2 },
    { id: "rhumatologie", semesterId: "s6", title: "Rhumatologie", image: null, coursesCount: 15, progress: 0, status: "not_started", order: 3 },
    { id: "dermatologie", semesterId: "s6", title: "Dermatologie", image: null, coursesCount: 12, progress: 0, status: "not_started", order: 4 },
  ],
};

export function getModulesForSemester(semesterId: string): Module[] {
  // Archived / deleted content is hidden from students too.
  return filterVisible("module", (MODULES_BY_SEMESTER[semesterId] ?? []).slice()).sort((a, b) => a.order - b.order);
}

export function getSemesterProgress(modules: Module[]): number {
  if (modules.length === 0) return 0;
  const total = modules.reduce((sum, m) => sum + m.progress, 0);
  return Math.round(total / modules.length);
}