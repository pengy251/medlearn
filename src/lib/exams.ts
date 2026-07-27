import { filterVisible } from "./admin-lifecycle";
import type { QcmQuestion } from "./qcm";

export type Exam = {
  id: string;
  moduleId: string;
  title: string;
  year: number;
  sessionType: "normale" | "rattrapage";
  questionsCount: number;
  durationMinutes: number;
  questions: QcmQuestion[];
};

function makeQuestions(examId: string, count: number): QcmQuestion[] {
  const pool: Omit<QcmQuestion, "id" | "sessionId" | "order" | "originalNumber">[] = [
    {
      type: "multiple",
      text: "Concernant le syndrome coronarien aigu, quelles propositions sont exactes ?",
      images: [
        "https://images.unsplash.com/photo-1530026405186-ed1f139313f8?w=1600&q=80",
      ],
      proofImage: "/sample-summary.pdf",
      proofSource: "Résumé de cardiologie — page 12",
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
      type: "single",
      text: "Quel est le traitement de reperfusion de référence du SCA ST+ dans les 120 premières minutes ?",
      images: [],
      proofImage: null,
      proofSource: null,
      propositions: [
        { id: "a", label: "A", text: "Thrombolyse intraveineuse en première intention", isCorrect: false },
        { id: "b", label: "B", text: "Angioplastie coronaire percutanée primaire", isCorrect: true },
        { id: "c", label: "C", text: "Pontage aorto-coronarien en urgence", isCorrect: false },
        { id: "d", label: "D", text: "Traitement médical seul", isCorrect: false },
      ],
    },
    {
      type: "single",
      text: "Quel biomarqueur est le plus spécifique de la nécrose myocardique ?",
      images: [],
      proofImage: null,
      proofSource: null,
      propositions: [
        { id: "a", label: "A", text: "CPK totale", isCorrect: false },
        { id: "b", label: "B", text: "Troponine cardiaque ultra-sensible", isCorrect: true },
        { id: "c", label: "C", text: "LDH", isCorrect: false },
        { id: "d", label: "D", text: "Myoglobine", isCorrect: false },
      ],
    },
    {
      type: "multiple",
      text: "Quelles sont les complications précoces possibles d'un infarctus du myocarde ?",
      images: [],
      proofImage: null,
      proofSource: null,
      propositions: [
        { id: "a", label: "A", text: "Troubles du rythme ventriculaire", isCorrect: true },
        { id: "b", label: "B", text: "Insuffisance cardiaque aiguë", isCorrect: true },
        { id: "c", label: "C", text: "Rupture de paroi libre", isCorrect: true },
        { id: "d", label: "D", text: "Guérison complète immédiate", isCorrect: false },
      ],
    },
    {
      type: "single",
      text: "Quel score évalue le risque ischémique dans le SCA non ST+ ?",
      images: [],
      proofImage: null,
      proofSource: null,
      propositions: [
        { id: "a", label: "A", text: "Score de GRACE", isCorrect: true },
        { id: "b", label: "B", text: "Score de Wells", isCorrect: false },
        { id: "c", label: "C", text: "Score CHA₂DS₂-VASc", isCorrect: false },
        { id: "d", label: "D", text: "Score de Genève", isCorrect: false },
      ],
    },
  ];

  return Array.from({ length: count }, (_, i) => {
    const base = pool[i % pool.length];
    return {
      ...base,
      id: `${examId}-q${i + 1}`,
      sessionId: examId,
      order: i + 1,
      originalNumber: `Q${i + 1}`,
    };
  });
}

const EXAMS_BY_MODULE: Record<string, Exam[]> = {
  cardiologie: [
    {
      id: "normale-2026",
      moduleId: "cardiologie",
      title: "Session normale 2026",
      year: 2026,
      sessionType: "normale",
      questionsCount: 50,
      durationMinutes: 60,
      questions: makeQuestions("cardiologie-normale-2026", 50),
    },
    {
      id: "rattrapage-2026",
      moduleId: "cardiologie",
      title: "Session de rattrapage 2026",
      year: 2026,
      sessionType: "rattrapage",
      questionsCount: 50,
      durationMinutes: 60,
      questions: makeQuestions("cardiologie-rattrapage-2026", 50),
    },
    {
      id: "normale-2025",
      moduleId: "cardiologie",
      title: "Session normale 2025",
      year: 2025,
      sessionType: "normale",
      questionsCount: 50,
      durationMinutes: 60,
      questions: makeQuestions("cardiologie-normale-2025", 50),
    },
    {
      id: "rattrapage-2025",
      moduleId: "cardiologie",
      title: "Session de rattrapage 2025",
      year: 2025,
      sessionType: "rattrapage",
      questionsCount: 50,
      durationMinutes: 60,
      questions: makeQuestions("cardiologie-rattrapage-2025", 50),
    },
  ],
};

export function getExamsForModule(moduleId: string): Exam[] {
  return filterVisible("exam", EXAMS_BY_MODULE[moduleId] ?? []);
}

export function getExam(moduleId: string, examId: string): Exam | null {
  return getExamsForModule(moduleId).find((e) => e.id === examId) ?? null;
}

// ---------- Persistence ----------

export type ExamAttemptState = {
  examId: string;
  startedAt: number; // epoch ms
  finishedAt: number | null;
  currentQuestionId: string;
  answers: Record<string, string[]>; // questionId -> selected proposition ids
};

const STORAGE_KEY = "medlearn:exam-attempts";

type AttemptsMap = Record<string, ExamAttemptState>;

function readAll(): AttemptsMap {
  if (typeof window === "undefined") return {};
  try {
    return JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? "{}") as AttemptsMap;
  } catch {
    return {};
  }
}

function writeAll(map: AttemptsMap) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(map));
}

export function getExamAttempt(examId: string): ExamAttemptState | null {
  return readAll()[examId] ?? null;
}

export function saveExamAttempt(state: ExamAttemptState) {
  const map = readAll();
  map[state.examId] = state;
  writeAll(map);
}

export function resetExamAttempt(examId: string) {
  const map = readAll();
  delete map[examId];
  writeAll(map);
}