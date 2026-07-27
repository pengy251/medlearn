export type FormationAccessState = "locked" | "unlocked";

export type FormationItemType = "video" | "pdf";

export type FormationItem = {
  id: string;
  formationId: string;
  type: FormationItemType;
  title: string;
  description?: string;
  url: string;
  order: number;
  chapter: string;
  durationSeconds?: number;
};

export type Formation = {
  id: string;
  title: string;
  description: string;
  cover: string | null;
  accessState: FormationAccessState;
  createdAt: string;
};

const SAMPLE_VIDEO =
  "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4";
const SAMPLE_PDF = "/sample-summary.pdf";

export const FORMATIONS: Formation[] = [
  {
    id: "anatomie-complete",
    title: "Anatomie complète",
    description:
      "Un parcours structuré pour maîtriser l'anatomie régionale, illustré et synthétisé.",
    cover: null,
    accessState: "unlocked",
    createdAt: "2025-10-10",
  },
  {
    id: "cardio-approfondie",
    title: "Cardiologie approfondie",
    description:
      "Sémiologie, ECG et prise en charge des urgences cardiovasculaires.",
    cover: null,
    accessState: "locked",
    createdAt: "2025-11-02",
  },
  {
    id: "neurologie-clinique",
    title: "Neurologie clinique",
    description: "Grands syndromes neurologiques et raisonnement clinique.",
    cover: null,
    accessState: "locked",
    createdAt: "2025-09-15",
  },
  {
    id: "urgences-medicales",
    title: "Urgences médicales",
    description: "Conduites à tenir face aux urgences vitales et fonctionnelles.",
    cover: null,
    accessState: "unlocked",
    createdAt: "2025-11-18",
  },
  {
    id: "pneumo-integral",
    title: "Pneumologie intégrale",
    description: "Asthme, BPCO, infections respiratoires — les fondamentaux.",
    cover: null,
    accessState: "locked",
    createdAt: "2025-08-30",
  },
];

export const ITEMS_BY_FORMATION: Record<string, FormationItem[]> = {
  "anatomie-complete": [
    { id: "i1", formationId: "anatomie-complete", type: "video", title: "Bienvenue", description: "Présentation de la formation.", url: SAMPLE_VIDEO, order: 1, chapter: "Introduction", durationSeconds: 240 },
    { id: "i2", formationId: "anatomie-complete", type: "video", title: "Repères anatomiques", url: SAMPLE_VIDEO, order: 2, chapter: "Introduction", durationSeconds: 540 },
    { id: "i3", formationId: "anatomie-complete", type: "pdf", title: "Fiche mémo — Repères", url: SAMPLE_PDF, order: 3, chapter: "Introduction" },
    { id: "i4", formationId: "anatomie-complete", type: "video", title: "Anatomie du thorax", url: SAMPLE_VIDEO, order: 4, chapter: "Thorax", durationSeconds: 720 },
    { id: "i5", formationId: "anatomie-complete", type: "pdf", title: "Résumé — Thorax", url: SAMPLE_PDF, order: 5, chapter: "Thorax" },
    { id: "i6", formationId: "anatomie-complete", type: "video", title: "Cas clinique thoracique", url: SAMPLE_VIDEO, order: 6, chapter: "Thorax", durationSeconds: 480 },
    { id: "i7", formationId: "anatomie-complete", type: "video", title: "Anatomie de l'abdomen", url: SAMPLE_VIDEO, order: 7, chapter: "Abdomen", durationSeconds: 660 },
    { id: "i8", formationId: "anatomie-complete", type: "pdf", title: "Fiche mémo — Abdomen", url: SAMPLE_PDF, order: 8, chapter: "Abdomen" },
    { id: "i9", formationId: "anatomie-complete", type: "video", title: "Conclusion & synthèse", url: SAMPLE_VIDEO, order: 9, chapter: "Synthèse", durationSeconds: 360 },
  ],
  "urgences-medicales": [
    { id: "u1", formationId: "urgences-medicales", type: "video", title: "Introduction aux urgences", url: SAMPLE_VIDEO, order: 1, chapter: "Introduction", durationSeconds: 300 },
    { id: "u2", formationId: "urgences-medicales", type: "pdf", title: "Algorithme ACLS", url: SAMPLE_PDF, order: 2, chapter: "Introduction" },
    { id: "u3", formationId: "urgences-medicales", type: "video", title: "Arrêt cardiaque", url: SAMPLE_VIDEO, order: 3, chapter: "Cardiovasculaire", durationSeconds: 720 },
    { id: "u4", formationId: "urgences-medicales", type: "video", title: "Choc anaphylactique", url: SAMPLE_VIDEO, order: 4, chapter: "Allergologie", durationSeconds: 540 },
    { id: "u5", formationId: "urgences-medicales", type: "pdf", title: "Fiche mémo — Anaphylaxie", url: SAMPLE_PDF, order: 5, chapter: "Allergologie" },
  ],
};

export function getFormationById(id: string): Formation | null {
  return FORMATIONS.find((f) => f.id === id) ?? null;
}

export function getItemsForFormation(id: string): FormationItem[] {
  const list = ITEMS_BY_FORMATION[id] ?? [];
  return [...list].sort((a, b) => a.order - b.order);
}

export function getItemCounts(formationId: string) {
  const items = getItemsForFormation(formationId);
  return {
    videos: items.filter((i) => i.type === "video").length,
    pdfs: items.filter((i) => i.type === "pdf").length,
    total: items.length,
  };
}

// ---------- Progress persistence ----------

const COMPLETED_KEY = "medlearn:formation-completed";
const CURRENT_KEY = "medlearn:formation-current";

type CompletedMap = Record<string, string[]>; // formationId -> itemIds

function readCompleted(): CompletedMap {
  if (typeof window === "undefined") return {};
  try {
    return JSON.parse(window.localStorage.getItem(COMPLETED_KEY) ?? "{}") as CompletedMap;
  } catch {
    return {};
  }
}

function writeCompleted(map: CompletedMap) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(COMPLETED_KEY, JSON.stringify(map));
}

export function getCompletedItemIds(formationId: string): string[] {
  return readCompleted()[formationId] ?? [];
}

export function markItemCompleted(formationId: string, itemId: string) {
  const map = readCompleted();
  const set = new Set(map[formationId] ?? []);
  set.add(itemId);
  map[formationId] = Array.from(set);
  writeCompleted(map);
}

export function getFormationProgressPercent(formationId: string): number {
  const total = getItemsForFormation(formationId).length;
  if (!total) return 0;
  const done = getCompletedItemIds(formationId).length;
  return Math.min(100, Math.round((done / total) * 100));
}

export function getCurrentItemId(formationId: string): string | null {
  if (typeof window === "undefined") return null;
  try {
    const map = JSON.parse(window.localStorage.getItem(CURRENT_KEY) ?? "{}") as Record<string, string>;
    return map[formationId] ?? null;
  } catch {
    return null;
  }
}

export function setCurrentItemId(formationId: string, itemId: string) {
  if (typeof window === "undefined") return;
  try {
    const map = JSON.parse(window.localStorage.getItem(CURRENT_KEY) ?? "{}") as Record<string, string>;
    map[formationId] = itemId;
    window.localStorage.setItem(CURRENT_KEY, JSON.stringify(map));
  } catch {
    /* ignore */
  }
}