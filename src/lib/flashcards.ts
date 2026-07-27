export type Flashcard = {
  id: string;
  courseId: string;
  question: string;
  answer: string;
  order: number;
};

/** Temporary mock flashcards per course. */
export const FLASHCARDS_BY_COURSE: Record<string, Flashcard[]> = {
  "syndrome-coronarien-aigu": [
    {
      id: "fc-1",
      courseId: "syndrome-coronarien-aigu",
      question: "Quels sont les principaux signes ECG d'un syndrome coronarien aigu ?",
      answer:
        "Sus-décalage ou sous-décalage du segment ST, inversion de l'onde T et apparition possible d'ondes Q.",
      order: 1,
    },
    {
      id: "fc-2",
      courseId: "syndrome-coronarien-aigu",
      question: "Quelle est la définition du SCA ST+ ?",
      answer:
        "Douleur thoracique prolongée associée à un sus-décalage persistant du segment ST sur au moins deux dérivations contiguës.",
      order: 2,
    },
    {
      id: "fc-3",
      courseId: "syndrome-coronarien-aigu",
      question: "Quel biomarqueur cardiaque est le plus spécifique de la nécrose myocardique ?",
      answer:
        "La troponine cardiaque (T ou I) ultra-sensible, dont l'élévation cinétique confirme l'infarctus.",
      order: 3,
    },
    {
      id: "fc-4",
      courseId: "syndrome-coronarien-aigu",
      question: "Quel est le traitement de reperfusion de référence du SCA ST+ ?",
      answer:
        "L'angioplastie coronaire percutanée primaire, idéalement dans les 120 minutes suivant le premier contact médical.",
      order: 4,
    },
    {
      id: "fc-5",
      courseId: "syndrome-coronarien-aigu",
      question: "Quelle bithérapie antiplaquettaire est habituellement prescrite après un SCA ?",
      answer:
        "Aspirine à faible dose associée à un inhibiteur du P2Y12 (ticagrélor, prasugrel ou clopidogrel) pendant 12 mois.",
      order: 5,
    },
    {
      id: "fc-6",
      courseId: "syndrome-coronarien-aigu",
      question: "Quels sont les facteurs de risque cardiovasculaire modifiables majeurs ?",
      answer:
        "Tabac, hypertension artérielle, dyslipidémie, diabète, obésité, sédentarité et stress chronique.",
      order: 6,
    },
    {
      id: "fc-7",
      courseId: "syndrome-coronarien-aigu",
      question: "Quelle complication mécanique redouter après un infarctus étendu ?",
      answer:
        "Rupture septale, insuffisance mitrale aiguë par rupture de pilier ou rupture de la paroi libre du ventricule gauche.",
      order: 7,
    },
    {
      id: "fc-8",
      courseId: "syndrome-coronarien-aigu",
      question: "Quelle est la place de la coronarographie dans le SCA non ST+ ?",
      answer:
        "Elle est indiquée en urgence (<2h) si haut risque, sinon dans les 24 à 72h selon le score GRACE.",
      order: 8,
    },
  ],
};

export function getFlashcardsForCourse(courseId: string): Flashcard[] {
  const list = FLASHCARDS_BY_COURSE[courseId];
  if (!list) return [];
  return list.slice().sort((a, b) => a.order - b.order);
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