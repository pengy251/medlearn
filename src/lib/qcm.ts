export type QcmSessionType = "normal" | "rattrapage";

export type QcmSession = {
  id: string;
  courseId: string;
  type: QcmSessionType;
  year: number;
  label: string;
  order: number;
};

export type QcmProposition = {
  id: string;
  label: string;
  text: string;
  isCorrect: boolean;
};

export type QcmQuestion = {
  id: string;
  sessionId: string;
  originalNumber: string;
  type: "single" | "multiple";
  text: string;
  images: string[];
  proofImage: string | null;
  proofSource: string | null;
  propositions: QcmProposition[];
  order: number;
  /** Optional mock percentage per proposition id. */
  stats?: Record<string, number>;
};

export const QCM_SESSIONS_BY_COURSE: Record<string, QcmSession[]> = {
  "syndrome-coronarien-aigu": [
    { id: "normal-2026", courseId: "syndrome-coronarien-aigu", type: "normal", year: 2026, label: "Normal 2026", order: 1 },
    { id: "rattrapage-2026", courseId: "syndrome-coronarien-aigu", type: "rattrapage", year: 2026, label: "Rattrapage 2026", order: 2 },
    { id: "normal-2025", courseId: "syndrome-coronarien-aigu", type: "normal", year: 2025, label: "Normal 2025", order: 3 },
    { id: "rattrapage-2025", courseId: "syndrome-coronarien-aigu", type: "rattrapage", year: 2025, label: "Rattrapage 2025", order: 4 },
  ],
};

export const QCM_QUESTIONS_BY_SESSION: Record<string, QcmQuestion[]> = {
  "normal-2026": [
    {
      id: "normal-2026-q1",
      sessionId: "normal-2026",
      originalNumber: "Q1",
      type: "multiple",
      text: "Concernant le syndrome coronarien aigu, quelles propositions sont exactes ?",
      images: [
        "https://images.unsplash.com/photo-1530026405186-ed1f139313f8?w=1600&q=80",
        "https://images.unsplash.com/photo-1559757175-5700dde675bc?w=1600&q=80",
        "https://images.unsplash.com/photo-1580281657527-47f249e8f4df?w=1600&q=80",
      ],
      proofImage: "/sample-summary.pdf",
      proofSource: "Résumé de cardiologie — page 12",
      order: 1,
      stats: { a: 82, b: 76, c: 11, d: 69, e: 4 },
      propositions: [
        { id: "a", label: "A", text: "Douleur thoracique constrictive et prolongée", isCorrect: true },
        { id: "b", label: "B", text: "Élévation dynamique de la troponine ultra-sensible", isCorrect: true },
        { id: "c", label: "C", text: "Hypoglycémie systématique associée", isCorrect: false },
        { id: "d", label: "D", text: "Modifications du segment ST à l'ECG", isCorrect: true },
        { id: "e", label: "E", text: "Absence totale de risque rythmique", isCorrect: false },
      ],
    },
    {
      id: "normal-2026-q3",
      sessionId: "normal-2026",
      originalNumber: "Q3",
      type: "single",
      text: "Quel est le traitement de reperfusion de référence du SCA ST+ dans les 120 premières minutes ?",
      images: [],
      proofImage: null,
      proofSource: null,
      order: 2,
      propositions: [
        { id: "a", label: "A", text: "Thrombolyse intraveineuse en première intention", isCorrect: false },
        { id: "b", label: "B", text: "Angioplastie coronaire percutanée primaire", isCorrect: true },
        { id: "c", label: "C", text: "Pontage aorto-coronarien en urgence", isCorrect: false },
        { id: "d", label: "D", text: "Traitement médical seul", isCorrect: false },
      ],
    },
  ],
  "rattrapage-2026": [
    {
      id: "rattrapage-2026-q2",
      sessionId: "rattrapage-2026",
      originalNumber: "Q2",
      type: "multiple",
      text: "Quels examens sont indispensables au diagnostic initial d'un SCA ?",
      images: [],
      proofImage: null,
      proofSource: "Résumé de cardiologie — page 15",
      order: 1,
      propositions: [
        { id: "a", label: "A", text: "ECG 12 dérivations dès le premier contact", isCorrect: true },
        { id: "b", label: "B", text: "Dosage de la troponine ultra-sensible", isCorrect: true },
        { id: "c", label: "C", text: "Scanner cérébral systématique", isCorrect: false },
        { id: "d", label: "D", text: "Radiographie thoracique", isCorrect: true },
      ],
    },
  ],
  "normal-2025": [
    {
      id: "normal-2025-q5",
      sessionId: "normal-2025",
      originalNumber: "Q5",
      type: "multiple",
      text: "Concernant la prise en charge médicamenteuse au long cours après un SCA, quelles propositions sont exactes ?",
      images: [],
      proofImage: null,
      proofSource: "Résumé de cardiologie — page 18",
      order: 1,
      stats: { a: 88, b: 72, c: 9, d: 65, e: 7 },
      propositions: [
        { id: "a", label: "A", text: "Aspirine à faible dose au long cours", isCorrect: true },
        { id: "b", label: "B", text: "Bithérapie antiplaquettaire pendant 12 mois", isCorrect: true },
        { id: "c", label: "C", text: "Arrêt systématique des bêtabloquants à 1 mois", isCorrect: false },
        { id: "d", label: "D", text: "Statine à forte intensité", isCorrect: true },
        { id: "e", label: "E", text: "Anticoagulation curative à vie", isCorrect: false },
      ],
    },
    {
      id: "normal-2025-q7",
      sessionId: "normal-2025",
      originalNumber: "Q7",
      type: "single",
      text: "Quel biomarqueur est le plus spécifique de la nécrose myocardique ?",
      images: [],
      proofImage: null,
      proofSource: null,
      order: 2,
      propositions: [
        { id: "a", label: "A", text: "CPK totale", isCorrect: false },
        { id: "b", label: "B", text: "Troponine cardiaque ultra-sensible", isCorrect: true },
        { id: "c", label: "C", text: "LDH", isCorrect: false },
        { id: "d", label: "D", text: "Myoglobine", isCorrect: false },
      ],
    },
    {
      id: "normal-2025-q9",
      sessionId: "normal-2025",
      originalNumber: "Q9",
      type: "multiple",
      text: "Quelles sont les complications précoces possibles d'un infarctus du myocarde ?",
      images: [],
      proofImage: null,
      proofSource: null,
      order: 3,
      propositions: [
        { id: "a", label: "A", text: "Troubles du rythme ventriculaire", isCorrect: true },
        { id: "b", label: "B", text: "Insuffisance cardiaque aiguë", isCorrect: true },
        { id: "c", label: "C", text: "Rupture de paroi libre", isCorrect: true },
        { id: "d", label: "D", text: "Guérison complète immédiate", isCorrect: false },
      ],
    },
  ],
  "rattrapage-2025": [
    {
      id: "rattrapage-2025-q1",
      sessionId: "rattrapage-2025",
      originalNumber: "Q1",
      type: "single",
      text: "Quel score évalue le risque ischémique dans le SCA non ST+ ?",
      images: [],
      proofImage: null,
      proofSource: null,
      order: 1,
      propositions: [
        { id: "a", label: "A", text: "Score de GRACE", isCorrect: true },
        { id: "b", label: "B", text: "Score de Wells", isCorrect: false },
        { id: "c", label: "C", text: "Score CHA₂DS₂-VASc", isCorrect: false },
        { id: "d", label: "D", text: "Score de Genève", isCorrect: false },
      ],
    },
    {
      id: "rattrapage-2025-q4",
      sessionId: "rattrapage-2025",
      originalNumber: "Q4",
      type: "multiple",
      text: "Concernant les facteurs de risque cardiovasculaire modifiables, quelles propositions sont exactes ?",
      images: [],
      proofImage: null,
      proofSource: null,
      order: 2,
      propositions: [
        { id: "a", label: "A", text: "Tabagisme actif", isCorrect: true },
        { id: "b", label: "B", text: "Hypertension artérielle", isCorrect: true },
        { id: "c", label: "C", text: "Âge", isCorrect: false },
        { id: "d", label: "D", text: "Dyslipidémie", isCorrect: true },
        { id: "e", label: "E", text: "Sexe masculin", isCorrect: false },
      ],
    },
  ],
};

export function getSessionsForCourse(courseId: string): QcmSession[] {
  return (QCM_SESSIONS_BY_COURSE[courseId] ?? []).slice().sort((a, b) => a.order - b.order);
}

export function getQuestionsForSession(sessionId: string): QcmQuestion[] {
  return (QCM_QUESTIONS_BY_SESSION[sessionId] ?? []).slice().sort((a, b) => a.order - b.order);
}

export function getAllQuestionsForCourse(courseId: string): QcmQuestion[] {
  return getSessionsForCourse(courseId).flatMap((s) => getQuestionsForSession(s.id));
}

export function getQuestionById(courseId: string, questionId: string): QcmQuestion | null {
  return getAllQuestionsForCourse(courseId).find((q) => q.id === questionId) ?? null;
}

export function getSessionById(courseId: string, sessionId: string): QcmSession | null {
  return getSessionsForCourse(courseId).find((s) => s.id === sessionId) ?? null;
}

// ---------- Persistence (localStorage) ----------

export type QcmAnswerState = {
  questionId: string;
  selectedPropositionIds: string[];
  validated: boolean;
};

const ANSWERS_KEY = "medlearn:qcm-answers";
const CURSOR_KEY = "medlearn:qcm-cursor";

type AnswersMap = Record<string, QcmAnswerState>;

function readAnswers(): AnswersMap {
  if (typeof window === "undefined") return {};
  try {
    return JSON.parse(window.localStorage.getItem(ANSWERS_KEY) ?? "{}") as AnswersMap;
  } catch {
    return {};
  }
}

function writeAnswers(map: AnswersMap) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(ANSWERS_KEY, JSON.stringify(map));
}

export function getAnswerState(questionId: string): QcmAnswerState | null {
  return readAnswers()[questionId] ?? null;
}

export function saveAnswerState(state: QcmAnswerState) {
  const map = readAnswers();
  map[state.questionId] = state;
  writeAnswers(map);
}

export function resetAnswerState(questionId: string) {
  const map = readAnswers();
  delete map[questionId];
  writeAnswers(map);
}

export function resetAllAnswersForCourse(courseId: string) {
  const ids = new Set(getAllQuestionsForCourse(courseId).map((q) => q.id));
  const map = readAnswers();
  for (const id of Object.keys(map)) if (ids.has(id)) delete map[id];
  writeAnswers(map);
}

type CursorMap = Record<string, string>;

export function getSavedQuestionId(courseId: string): string | null {
  if (typeof window === "undefined") return null;
  try {
    const map = JSON.parse(window.localStorage.getItem(CURSOR_KEY) ?? "{}") as CursorMap;
    return map[courseId] ?? null;
  } catch {
    return null;
  }
}

export function saveQuestionId(courseId: string, questionId: string) {
  if (typeof window === "undefined") return;
  let map: CursorMap = {};
  try {
    map = JSON.parse(window.localStorage.getItem(CURSOR_KEY) ?? "{}");
  } catch {}
  map[courseId] = questionId;
  window.localStorage.setItem(CURSOR_KEY, JSON.stringify(map));
}