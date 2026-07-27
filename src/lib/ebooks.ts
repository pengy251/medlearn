export type EbookCategory =
  | "Cardiologie"
  | "Neurologie"
  | "Pneumologie"
  | "Chirurgie"
  | "Biochimie"
  | "Physiologie"
  | "Anatomie";

export type EbookAccessState = "locked" | "unlocked";

export type Ebook = {
  id: string;
  title: string;
  cover: string | null;
  category: EbookCategory;
  description: string;
  pages: number;
  pdfUrl: string;
  accessState: EbookAccessState;
  createdAt: string; // ISO — used for "Plus récents"
};

export const EBOOK_CATEGORIES: EbookCategory[] = [
  "Cardiologie",
  "Neurologie",
  "Pneumologie",
  "Chirurgie",
  "Biochimie",
  "Physiologie",
  "Anatomie",
];

export const EBOOKS: Ebook[] = [
  {
    id: "cardiologie-clinique",
    title: "Cardiologie Clinique",
    cover: null,
    category: "Cardiologie",
    description:
      "Les fondamentaux de la cardiologie clinique : sémiologie, ECG, urgences et prise en charge.",
    pages: 220,
    pdfUrl: "/sample-summary.pdf",
    accessState: "unlocked",
    createdAt: "2025-09-12",
  },
  {
    id: "neuro-essentiel",
    title: "Neurologie — L'essentiel",
    cover: null,
    category: "Neurologie",
    description: "Un panorama clair des grands syndromes neurologiques et de leur exploration.",
    pages: 184,
    pdfUrl: "/sample-summary.pdf",
    accessState: "locked",
    createdAt: "2025-10-02",
  },
  {
    id: "pneumo-pratique",
    title: "Pneumologie Pratique",
    cover: null,
    category: "Pneumologie",
    description: "Asthme, BPCO, pneumopathies : les conduites à tenir résumées.",
    pages: 156,
    pdfUrl: "/sample-summary.pdf",
    accessState: "locked",
    createdAt: "2025-08-20",
  },
  {
    id: "chir-generale",
    title: "Chirurgie Générale",
    cover: null,
    category: "Chirurgie",
    description: "Les grandes urgences chirurgicales abdominales et leurs prises en charge.",
    pages: 240,
    pdfUrl: "/sample-summary.pdf",
    accessState: "locked",
    createdAt: "2025-11-05",
  },
  {
    id: "biochimie-metabolique",
    title: "Biochimie Métabolique",
    cover: null,
    category: "Biochimie",
    description: "Voies métaboliques, régulations et applications cliniques.",
    pages: 198,
    pdfUrl: "/sample-summary.pdf",
    accessState: "locked",
    createdAt: "2025-07-14",
  },
  {
    id: "physio-integrative",
    title: "Physiologie Intégrative",
    cover: null,
    category: "Physiologie",
    description: "Grandes fonctions physiologiques expliquées de manière intégrative.",
    pages: 210,
    pdfUrl: "/sample-summary.pdf",
    accessState: "unlocked",
    createdAt: "2025-10-18",
  },
  {
    id: "anatomie-topographique",
    title: "Anatomie Topographique",
    cover: null,
    category: "Anatomie",
    description: "Repères anatomiques régionaux illustrés pour l'externat.",
    pages: 276,
    pdfUrl: "/sample-summary.pdf",
    accessState: "locked",
    createdAt: "2025-06-01",
  },
  {
    id: "cardio-rythmologie",
    title: "Rythmologie Appliquée",
    cover: null,
    category: "Cardiologie",
    description: "Troubles du rythme : reconnaître, comprendre, traiter.",
    pages: 168,
    pdfUrl: "/sample-summary.pdf",
    accessState: "locked",
    createdAt: "2025-11-20",
  },
];

export function getEbookById(id: string): Ebook | null {
  return EBOOKS.find((e) => e.id === id) ?? null;
}

const PROGRESS_KEY = "medlearn:ebook-progress";

type ProgressMap = Record<string, { page: number; total: number; updatedAt: number }>;

function readMap(): ProgressMap {
  if (typeof window === "undefined") return {};
  try {
    return JSON.parse(window.localStorage.getItem(PROGRESS_KEY) ?? "{}") as ProgressMap;
  } catch {
    return {};
  }
}

export function getEbookProgress(id: string) {
  return readMap()[id] ?? null;
}

export function saveEbookProgress(id: string, page: number, total: number) {
  if (typeof window === "undefined") return;
  const map = readMap();
  map[id] = { page, total, updatedAt: Date.now() };
  window.localStorage.setItem(PROGRESS_KEY, JSON.stringify(map));
}

export function getEbookProgressPercent(id: string, fallbackPages: number) {
  const p = getEbookProgress(id);
  if (!p || !p.total) return 0;
  return Math.round((p.page / (p.total || fallbackPages)) * 100);
}