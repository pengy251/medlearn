import { useEffect, useState, useCallback } from "react";

export type SemesterPlan = "none" | "qcm_only" | "full";
export type AccessState = "locked" | "unlocked";
export type UserStatus = "Actif" | "En attente" | "Suspendu";

export type AdminUser = {
  id: string;
  username: string;
  gmail: string;
  faculty: string;
  year: string;
  status: UserStatus;
  registeredAt: string;
  lastActivityAt: string;
  avatarUrl: string;
};

export type SemesterAccess = {
  userId: string;
  semesterId: string;
  accessPlan: SemesterPlan;
  activatedAt: string;
  activatedBy: string;
};
export type EbookAccess = {
  userId: string;
  ebookId: string;
  accessState: AccessState;
  activatedAt: string;
  activatedBy: string;
};
export type FormationAccess = {
  userId: string;
  formationId: string;
  accessState: AccessState;
  activatedAt: string;
  activatedBy: string;
};

export type ActivationLogEntry = {
  id: string;
  userId: string;
  action: string;
  productType: "semester" | "ebook" | "formation";
  productId: string;
  productLabel: string;
  previousState: string;
  newState: string;
  admin: string;
  timestamp: string;
};

const KEYS = {
  users: "medlearn:admin:users",
  sem: "medlearn:admin:sem-access",
  eb: "medlearn:admin:ebook-access",
  form: "medlearn:admin:formation-access",
  log: "medlearn:admin:log",
};
const EVENT = "medlearn-admin-data";
const ADMIN_NAME = "Admin MedLearn";

const FACULTIES = [
  "Faculté de Médecine de Rabat",
  "Faculté de Médecine de Casablanca",
  "Faculté de Médecine de Marrakech",
  "Faculté de Médecine de Fès",
  "Faculté de Médecine d'Oujda",
];

const SEED_USERS: AdminUser[] = [
  ["Yassine Benali", "yassine.benali", "Actif", "3ème année"],
  ["Salma Amrani", "salma.amrani", "Actif", "5ème année"],
  ["Mehdi Idrissi", "mehdi.idrissi", "En attente", "2ème année"],
  ["Nour El Fassi", "nour.elfassi", "Actif", "4ème année"],
  ["Kenza Alaoui", "kenza.alaoui", "Suspendu", "6ème année"],
  ["Adam Rahmani", "adam.rahmani", "Actif", "1ère année"],
  ["Lina Bouzid", "lina.bouzid", "Actif", "5ème année"],
  ["Omar Chraibi", "omar.chraibi", "En attente", "3ème année"],
].map(([username, handle, status, year], i) => ({
  id: `u_${i + 1}`,
  username: username as string,
  gmail: `${handle}@gmail.com`,
  faculty: FACULTIES[i % FACULTIES.length],
  year: year as string,
  status: status as UserStatus,
  registeredAt: new Date(2026, 5 + (i % 3), 5 + i).toISOString(),
  lastActivityAt: new Date(2026, 6, 20 + (i % 7)).toISOString(),
  avatarUrl: `https://ui-avatars.com/api/?background=0EA5B7&color=fff&name=${encodeURIComponent(username as string)}`,
}));

const SEED_SEM: SemesterAccess[] = [
  { userId: "u_1", semesterId: "s5", accessPlan: "qcm_only", activatedAt: "2026-07-27T10:00:00Z", activatedBy: ADMIN_NAME },
  { userId: "u_1", semesterId: "s6", accessPlan: "full", activatedAt: "2026-07-28T10:00:00Z", activatedBy: ADMIN_NAME },
  { userId: "u_2", semesterId: "s5", accessPlan: "full", activatedAt: "2026-07-20T10:00:00Z", activatedBy: ADMIN_NAME },
  { userId: "u_4", semesterId: "s5", accessPlan: "qcm_only", activatedAt: "2026-07-15T10:00:00Z", activatedBy: ADMIN_NAME },
];
const SEED_EB: EbookAccess[] = [
  { userId: "u_1", ebookId: "cardiologie-clinique", accessState: "unlocked", activatedAt: "2026-07-22T10:00:00Z", activatedBy: ADMIN_NAME },
  { userId: "u_2", ebookId: "physio-integrative", accessState: "unlocked", activatedAt: "2026-07-18T10:00:00Z", activatedBy: ADMIN_NAME },
];
const SEED_FORM: FormationAccess[] = [
  { userId: "u_1", formationId: "ecg-masterclass", accessState: "unlocked", activatedAt: "2026-07-25T10:00:00Z", activatedBy: ADMIN_NAME },
];
const SEED_LOG: ActivationLogEntry[] = [
  { id: "l1", userId: "u_1", action: "Activation", productType: "semester", productId: "s5", productLabel: "S5", previousState: "Aucun accès", newState: "QCM uniquement", admin: ADMIN_NAME, timestamp: "2026-07-27T10:00:00Z" },
  { id: "l2", userId: "u_1", action: "Modification", productType: "semester", productId: "s6", productLabel: "S6", previousState: "QCM uniquement", newState: "Accès complet", admin: ADMIN_NAME, timestamp: "2026-07-28T10:00:00Z" },
  { id: "l3", userId: "u_1", action: "Activation", productType: "formation", productId: "ecg-masterclass", productLabel: "ECG Masterclass", previousState: "Non activé", newState: "Actif", admin: ADMIN_NAME, timestamp: "2026-07-25T10:00:00Z" },
];

function readList<T>(key: string, seed: T[]): T[] {
  if (typeof window === "undefined") return seed;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return seed;
    return JSON.parse(raw) as T[];
  } catch {
    return seed;
  }
}
function write<T>(key: string, value: T[]) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(key, JSON.stringify(value));
  window.dispatchEvent(new CustomEvent(EVENT));
}

export function listUsers(): AdminUser[] {
  return readList(KEYS.users, SEED_USERS);
}
export function getUser(id: string) {
  return listUsers().find((u) => u.id === id) ?? null;
}
export function updateUser(id: string, patch: Partial<AdminUser>) {
  const next = listUsers().map((u) => (u.id === id ? { ...u, ...patch } : u));
  write(KEYS.users, next);
}

export function listSemesterAccess(userId?: string): SemesterAccess[] {
  const all = readList(KEYS.sem, SEED_SEM);
  return userId ? all.filter((a) => a.userId === userId) : all;
}
export function listEbookAccess(userId?: string): EbookAccess[] {
  const all = readList(KEYS.eb, SEED_EB);
  return userId ? all.filter((a) => a.userId === userId) : all;
}
export function listFormationAccess(userId?: string): FormationAccess[] {
  const all = readList(KEYS.form, SEED_FORM);
  return userId ? all.filter((a) => a.userId === userId) : all;
}

function labelPlan(p: SemesterPlan) {
  return p === "full" ? "Accès complet" : p === "qcm_only" ? "QCM uniquement" : "Aucun accès";
}

export function setSemesterAccess(userId: string, semesterId: string, plan: SemesterPlan) {
  const all = listSemesterAccess();
  const existing = all.find((a) => a.userId === userId && a.semesterId === semesterId);
  const previous = existing ? labelPlan(existing.accessPlan) : "Aucun accès";
  let next: SemesterAccess[];
  if (plan === "none") {
    next = all.filter((a) => !(a.userId === userId && a.semesterId === semesterId));
  } else if (existing) {
    next = all.map((a) =>
      a.userId === userId && a.semesterId === semesterId
        ? { ...a, accessPlan: plan, activatedAt: new Date().toISOString(), activatedBy: ADMIN_NAME }
        : a,
    );
  } else {
    next = [
      ...all,
      { userId, semesterId, accessPlan: plan, activatedAt: new Date().toISOString(), activatedBy: ADMIN_NAME },
    ];
  }
  write(KEYS.sem, next);
  logActivation({
    userId,
    action: existing ? (plan === "none" ? "Retrait" : "Modification") : "Activation",
    productType: "semester",
    productId: semesterId,
    productLabel: semesterId.toUpperCase(),
    previousState: previous,
    newState: labelPlan(plan),
  });
}

export function setEbookAccess(userId: string, ebookId: string, state: AccessState, label = ebookId) {
  const all = listEbookAccess();
  const existing = all.find((a) => a.userId === userId && a.ebookId === ebookId);
  const previous = existing ? (existing.accessState === "unlocked" ? "Actif" : "Non activé") : "Non activé";
  const next: EbookAccess[] = existing
    ? all.map((a) =>
        a.userId === userId && a.ebookId === ebookId
          ? { ...a, accessState: state, activatedAt: new Date().toISOString(), activatedBy: ADMIN_NAME }
          : a,
      )
    : [...all, { userId, ebookId, accessState: state, activatedAt: new Date().toISOString(), activatedBy: ADMIN_NAME }];
  write(KEYS.eb, next);
  logActivation({
    userId,
    action: state === "unlocked" ? "Activation" : "Retrait",
    productType: "ebook",
    productId: ebookId,
    productLabel: label,
    previousState: previous,
    newState: state === "unlocked" ? "Actif" : "Non activé",
  });
}

export function setFormationAccess(userId: string, formationId: string, state: AccessState, label = formationId) {
  const all = listFormationAccess();
  const existing = all.find((a) => a.userId === userId && a.formationId === formationId);
  const previous = existing ? (existing.accessState === "unlocked" ? "Actif" : "Non activé") : "Non activé";
  const next: FormationAccess[] = existing
    ? all.map((a) =>
        a.userId === userId && a.formationId === formationId
          ? { ...a, accessState: state, activatedAt: new Date().toISOString(), activatedBy: ADMIN_NAME }
          : a,
      )
    : [...all, { userId, formationId, accessState: state, activatedAt: new Date().toISOString(), activatedBy: ADMIN_NAME }];
  write(KEYS.form, next);
  logActivation({
    userId,
    action: state === "unlocked" ? "Activation" : "Retrait",
    productType: "formation",
    productId: formationId,
    productLabel: label,
    previousState: previous,
    newState: state === "unlocked" ? "Actif" : "Non activé",
  });
}

export function listHistory(userId?: string): ActivationLogEntry[] {
  const all = readList(KEYS.log, SEED_LOG);
  const scoped = userId ? all.filter((l) => l.userId === userId) : all;
  return scoped.slice().sort((a, b) => (a.timestamp < b.timestamp ? 1 : -1));
}

export function logActivation(entry: Omit<ActivationLogEntry, "id" | "timestamp" | "admin">) {
  const all = readList(KEYS.log, SEED_LOG);
  const next = [
    ...all,
    { ...entry, id: `l_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`, timestamp: new Date().toISOString(), admin: ADMIN_NAME },
  ];
  write(KEYS.log, next);
}

export function useAdminData<T>(read: () => T): T {
  // `read` is usually an inline arrow: keep it in a ref so the effect stays stable.
  const readRef = useRef(read);
  readRef.current = read;
  const [state, setState] = useState<T>(() => readRef.current());
  useEffect(() => {
    const on = () => setState(readRef.current());
    on();
    window.addEventListener(EVENT, on);
    window.addEventListener("storage", on);
    return () => {
      window.removeEventListener(EVENT, on);
      window.removeEventListener("storage", on);
    };
  }, []);
  return state;
}

export function planBadge(plan: SemesterPlan) {
  return labelPlan(plan);
}
export function stateBadge(s: AccessState) {
  return s === "unlocked" ? "Actif" : "Non activé";
}