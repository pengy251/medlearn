/**
 * Temporary local development persistence — replace with Supabase.
 *
 * Deterministic seeded demo content ("source: demo") for course-level items.
 * Every item has a STABLE id (`seed-...`) and explicitly references its course,
 * so the student interface and the admin interface resolve exactly the same
 * objects. These constants are read-only: admin edits are stored as overrides
 * and admin deletions as tombstones (see admin-lifecycle).
 */

export type SeedStatus = "draft" | "published" | "hidden";

export type SeedSummary = {
  id: string;
  courseId: string;
  title: string;
  fileUrl: string;
  fileName: string;
  printAllowed: boolean;
  status: SeedStatus;
  source: "demo";
};

export type SeedFlashcard = {
  id: string;
  courseId: string;
  question: string;
  answer: string;
  order: number;
  status: SeedStatus;
  source: "demo";
};

export type SeedVideo = {
  id: string;
  courseId: string;
  title: string;
  description?: string;
  videoUrl: string;
  thumbnail: string | null;
  durationSeconds: number;
  chapter: string | null;
  order: number;
  status: SeedStatus;
  source: "demo";
};

export type SeedQcmSession = {
  id: string;
  courseId: string;
  type: "Normal" | "Rattrapage";
  year: number;
  label: string;
  order: number;
  status: SeedStatus;
  source: "demo";
};

export type SeedProposition = { key: string; text: string; correct: boolean };

export type SeedQcmQuestion = {
  id: string;
  courseId: string;
  sessionId: string;
  originalNumber: string;
  text: string;
  type: "single" | "multiple";
  propositions: SeedProposition[];
  correctAnswers: string[];
  images: string[];
  proofSource: string | null;
  proofImage: string | null;
  order: number;
  status: SeedStatus;
  source: "demo";
};

const SAMPLE_VIDEO =
  "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4";

const props = (
  entries: [string, string, boolean][],
): SeedProposition[] => entries.map(([key, text, correct]) => ({ key, text, correct }));

const correctOf = (p: SeedProposition[]) => p.filter((x) => x.correct).map((x) => x.key);

function question(
  q: Omit<SeedQcmQuestion, "correctAnswers" | "status" | "source" | "images" | "proofSource" | "proofImage"> &
    Partial<Pick<SeedQcmQuestion, "images" | "proofSource" | "proofImage" | "status">>,
): SeedQcmQuestion {
  return {
    images: [],
    proofSource: null,
    proofImage: null,
    status: "published",
    ...q,
    correctAnswers: correctOf(q.propositions),
    source: "demo",
  };
}

/* ------------------------------ summaries -------------------------------- */

export const SEED_SUMMARIES: SeedSummary[] = [
  {
    id: "seed-pdf-examen-clinique-cv",
    courseId: "examen-clinique-cv",
    title: "Examen clinique cardiovasculaire — résumé",
    fileUrl: "/sample-summary.pdf",
    fileName: "examen-clinique-cv.pdf",
    printAllowed: true,
    status: "published",
    source: "demo",
  },
  {
    id: "seed-pdf-syndrome-coronarien-aigu",
    courseId: "syndrome-coronarien-aigu",
    title: "Syndrome coronarien aigu — résumé",
    fileUrl: "/sample-summary.pdf",
    fileName: "syndrome-coronarien-aigu.pdf",
    printAllowed: true,
    status: "published",
    source: "demo",
  },
  {
    id: "seed-pdf-ecg-normal",
    courseId: "ecg-normal",
    title: "ECG normal — résumé",
    fileUrl: "/sample-summary.pdf",
    fileName: "ecg-normal.pdf",
    printAllowed: false,
    status: "published",
    source: "demo",
  },
];

/* ------------------------------ flashcards ------------------------------- */

const CV_FLASHCARDS: [string, string][] = [
  [
    "Quels sont les quatre temps de l'examen clinique cardiovasculaire ?",
    "Inspection, palpation, percussion (limitée) et auscultation, complétés par la prise de la pression artérielle et l'examen des pouls périphériques.",
  ],
  [
    "Où palpe-t-on le choc de pointe chez un sujet normal ?",
    "Au 5e espace intercostal gauche, sur la ligne médio-claviculaire ; il est bref, localisé et non étalé.",
  ],
  [
    "Que traduit un choc de pointe dévié en bas et à gauche ?",
    "Une cardiomégalie par dilatation du ventricule gauche (surcharge volumétrique chronique).",
  ],
  [
    "Quels sont les foyers d'auscultation cardiaque ?",
    "Foyer aortique (2e EIC droit), pulmonaire (2e EIC gauche), tricuspidien (xiphoïde) et mitral (pointe).",
  ],
  [
    "À quoi correspondent B1 et B2 ?",
    "B1 = fermeture des valves auriculo-ventriculaires (début de systole) ; B2 = fermeture des valves sigmoïdes (début de diastole).",
  ],
  [
    "Comment recherche-t-on un reflux hépato-jugulaire ?",
    "Patient en décubitus à 45°, compression douce de l'hypocondre droit pendant 10 à 15 secondes : la turgescence jugulaire persistante signe une insuffisance cardiaque droite.",
  ],
  [
    "Quels sont les signes périphériques d'insuffisance cardiaque droite ?",
    "Turgescence jugulaire, reflux hépato-jugulaire, hépatomégalie douloureuse, œdèmes déclives et prise de poids.",
  ],
  [
    "Comment cote-t-on l'intensité d'un souffle cardiaque ?",
    "Sur 6 selon Levine : 1/6 à peine audible, 3/6 franc sans frémissement, 4/6 avec frémissement, 6/6 audible sans stéthoscope.",
  ],
];

const SCA_FLASHCARDS: [string, string][] = [
  [
    "Quels sont les principaux signes ECG d'un syndrome coronarien aigu ?",
    "Sus-décalage ou sous-décalage du segment ST, inversion de l'onde T et apparition possible d'ondes Q.",
  ],
  [
    "Quelle est la définition du SCA ST+ ?",
    "Douleur thoracique prolongée associée à un sus-décalage persistant du segment ST sur au moins deux dérivations contiguës.",
  ],
  [
    "Quel biomarqueur cardiaque est le plus spécifique de la nécrose myocardique ?",
    "La troponine cardiaque (T ou I) ultra-sensible, dont l'élévation cinétique confirme l'infarctus.",
  ],
  [
    "Quel est le traitement de reperfusion de référence du SCA ST+ ?",
    "L'angioplastie coronaire percutanée primaire, idéalement dans les 120 minutes suivant le premier contact médical.",
  ],
  [
    "Quelle bithérapie antiplaquettaire est habituellement prescrite après un SCA ?",
    "Aspirine à faible dose associée à un inhibiteur du P2Y12 (ticagrélor, prasugrel ou clopidogrel) pendant 12 mois.",
  ],
  [
    "Quels sont les facteurs de risque cardiovasculaire modifiables majeurs ?",
    "Tabac, hypertension artérielle, dyslipidémie, diabète, obésité, sédentarité et stress chronique.",
  ],
  [
    "Quelle complication mécanique redouter après un infarctus étendu ?",
    "Rupture septale, insuffisance mitrale aiguë par rupture de pilier ou rupture de la paroi libre du ventricule gauche.",
  ],
  [
    "Quelle est la place de la coronarographie dans le SCA non ST+ ?",
    "Elle est indiquée en urgence (<2h) si haut risque, sinon dans les 24 à 72h selon le score GRACE.",
  ],
];

function flashcards(courseId: string, rows: [string, string][]): SeedFlashcard[] {
  return rows.map(([question, answer], i) => ({
    id: `seed-fc-${courseId}-${i + 1}`,
    courseId,
    question,
    answer,
    order: i + 1,
    status: "published" as const,
    source: "demo" as const,
  }));
}

export const SEED_FLASHCARDS: SeedFlashcard[] = [
  ...flashcards("examen-clinique-cv", CV_FLASHCARDS),
  ...flashcards("syndrome-coronarien-aigu", SCA_FLASHCARDS),
];

/* -------------------------------- videos --------------------------------- */

function video(
  courseId: string,
  n: number,
  title: string,
  chapter: string | null,
  durationSeconds: number,
  description?: string,
): SeedVideo {
  return {
    id: `seed-video-${courseId}-${n}`,
    courseId,
    title,
    description,
    videoUrl: SAMPLE_VIDEO,
    thumbnail: null,
    durationSeconds,
    chapter,
    order: n,
    status: "published",
    source: "demo",
  };
}

export const SEED_VIDEOS: SeedVideo[] = [
  video("examen-clinique-cv", 1, "Interrogatoire et inspection du patient cardiaque", "Introduction", 540,
    "Conduite de l'interrogatoire, signes fonctionnels et inspection générale."),
  video("examen-clinique-cv", 2, "Palpation : choc de pointe et frémissements", "Examen physique", 660),
  video("examen-clinique-cv", 3, "Auscultation cardiaque : bruits normaux et souffles", "Examen physique", 900,
    "Foyers d'auscultation, B1/B2, souffles systoliques et diastoliques."),
  video("examen-clinique-cv", 4, "Pouls périphériques et pression artérielle", "Examen vasculaire", 480),
  video("syndrome-coronarien-aigu", 1, "Introduction au syndrome coronarien aigu", "Introduction", 540,
    "Vue d'ensemble du SCA, épidémiologie et enjeux cliniques."),
  video("syndrome-coronarien-aigu", 2, "Rappels anatomiques et vascularisation coronaire", "Introduction", 720),
  video("syndrome-coronarien-aigu", 3, "Physiopathologie du syndrome coronarien aigu", "Physiopathologie", 1080,
    "Rupture de plaque, thrombose et ischémie myocardique."),
  video("syndrome-coronarien-aigu", 4, "Cascade ischémique et nécrose myocardique", "Physiopathologie", 660),
  video("syndrome-coronarien-aigu", 5, "Diagnostic ECG et biomarqueurs", "Diagnostic et traitement", 840),
  video("syndrome-coronarien-aigu", 6, "Stratégies de reperfusion", "Diagnostic et traitement", 960),
];

/* --------------------------------- QCM ----------------------------------- */

export const SEED_QCM_SESSIONS: SeedQcmSession[] = [
  { id: "seed-qs-examen-clinique-cv-normal-2026", courseId: "examen-clinique-cv", type: "Normal", year: 2026, label: "Normal 2026", order: 1, status: "published", source: "demo" },
  { id: "seed-qs-examen-clinique-cv-rattrapage-2025", courseId: "examen-clinique-cv", type: "Rattrapage", year: 2025, label: "Rattrapage 2025", order: 2, status: "published", source: "demo" },
  { id: "seed-qs-syndrome-coronarien-aigu-normal-2026", courseId: "syndrome-coronarien-aigu", type: "Normal", year: 2026, label: "Normal 2026", order: 1, status: "published", source: "demo" },
  { id: "seed-qs-syndrome-coronarien-aigu-rattrapage-2026", courseId: "syndrome-coronarien-aigu", type: "Rattrapage", year: 2026, label: "Rattrapage 2026", order: 2, status: "published", source: "demo" },
  { id: "seed-qs-syndrome-coronarien-aigu-normal-2025", courseId: "syndrome-coronarien-aigu", type: "Normal", year: 2025, label: "Normal 2025", order: 3, status: "published", source: "demo" },
];

const CV_N26 = "seed-qs-examen-clinique-cv-normal-2026";
const CV_R25 = "seed-qs-examen-clinique-cv-rattrapage-2025";
const SCA_N26 = "seed-qs-syndrome-coronarien-aigu-normal-2026";
const SCA_R26 = "seed-qs-syndrome-coronarien-aigu-rattrapage-2026";
const SCA_N25 = "seed-qs-syndrome-coronarien-aigu-normal-2025";

export const SEED_QCM_QUESTIONS: SeedQcmQuestion[] = [
  question({
    id: "seed-qq-examen-clinique-cv-1",
    courseId: "examen-clinique-cv",
    sessionId: CV_N26,
    originalNumber: "Q1",
    text: "Concernant le choc de pointe, quelles propositions sont exactes ?",
    type: "multiple",
    order: 1,
    proofSource: "Résumé — Examen clinique cardiovasculaire, page 3",
    propositions: props([
      ["a", "Il siège normalement au 5e espace intercostal gauche", true],
      ["b", "Il est étalé et prolongé en cas d'hypertrophie ventriculaire gauche", true],
      ["c", "Il se palpe au foyer aortique", false],
      ["d", "Sa déviation en bas et à gauche évoque une cardiomégalie", true],
      ["e", "Il est toujours absent chez le sujet sain", false],
    ]),
  }),
  question({
    id: "seed-qq-examen-clinique-cv-2",
    courseId: "examen-clinique-cv",
    sessionId: CV_N26,
    originalNumber: "Q2",
    text: "Le bruit B2 correspond à :",
    type: "single",
    order: 2,
    propositions: props([
      ["a", "La fermeture des valves auriculo-ventriculaires", false],
      ["b", "La fermeture des valves sigmoïdes aortique et pulmonaire", true],
      ["c", "L'ouverture de la valve mitrale", false],
      ["d", "Le remplissage rapide du ventricule gauche", false],
    ]),
  }),
  question({
    id: "seed-qq-examen-clinique-cv-3",
    courseId: "examen-clinique-cv",
    sessionId: CV_N26,
    originalNumber: "Q3",
    text: "Quels signes témoignent d'une insuffisance cardiaque droite ?",
    type: "multiple",
    order: 3,
    propositions: props([
      ["a", "Turgescence des veines jugulaires", true],
      ["b", "Reflux hépato-jugulaire", true],
      ["c", "Œdèmes déclives des membres inférieurs", true],
      ["d", "Souffle diastolique aortique isolé", false],
    ]),
  }),
  question({
    id: "seed-qq-examen-clinique-cv-4",
    courseId: "examen-clinique-cv",
    sessionId: CV_R25,
    originalNumber: "Q1",
    text: "Un souffle coté 4/6 selon Levine se caractérise par :",
    type: "single",
    order: 1,
    propositions: props([
      ["a", "Un souffle à peine audible", false],
      ["b", "Un souffle franc sans frémissement", false],
      ["c", "Un souffle accompagné d'un frémissement palpatoire", true],
      ["d", "Un souffle audible sans stéthoscope", false],
    ]),
  }),
  question({
    id: "seed-qq-examen-clinique-cv-5",
    courseId: "examen-clinique-cv",
    sessionId: CV_R25,
    originalNumber: "Q2",
    text: "Concernant la prise de la pression artérielle, quelles propositions sont exactes ?",
    type: "multiple",
    order: 2,
    propositions: props([
      ["a", "Le brassard doit être adapté à la circonférence du bras", true],
      ["b", "La mesure se fait après au moins 5 minutes de repos", true],
      ["c", "Une seule mesure suffit pour affirmer une HTA", false],
      ["d", "La mesure aux deux bras recherche une asymétrie tensionnelle", true],
    ]),
  }),
  question({
    id: "seed-qq-syndrome-coronarien-aigu-1",
    courseId: "syndrome-coronarien-aigu",
    sessionId: SCA_N26,
    originalNumber: "Q1",
    text: "Concernant le syndrome coronarien aigu, quelles propositions sont exactes ?",
    type: "multiple",
    order: 1,
    proofSource: "Résumé de cardiologie — page 12",
    images: [
      "https://images.unsplash.com/photo-1530026405186-ed1f139313f8?w=1600&q=80",
      "https://images.unsplash.com/photo-1559757175-5700dde675bc?w=1600&q=80",
    ],
    propositions: props([
      ["a", "Douleur thoracique constrictive et prolongée", true],
      ["b", "Élévation dynamique de la troponine ultra-sensible", true],
      ["c", "Hypoglycémie systématique associée", false],
      ["d", "Modifications du segment ST à l'ECG", true],
      ["e", "Absence totale de risque rythmique", false],
    ]),
  }),
  question({
    id: "seed-qq-syndrome-coronarien-aigu-2",
    courseId: "syndrome-coronarien-aigu",
    sessionId: SCA_N26,
    originalNumber: "Q3",
    text: "Quel est le traitement de reperfusion de référence du SCA ST+ dans les 120 premières minutes ?",
    type: "single",
    order: 2,
    propositions: props([
      ["a", "Thrombolyse intraveineuse en première intention", false],
      ["b", "Angioplastie coronaire percutanée primaire", true],
      ["c", "Pontage aorto-coronarien en urgence", false],
      ["d", "Traitement médical seul", false],
    ]),
  }),
  question({
    id: "seed-qq-syndrome-coronarien-aigu-3",
    courseId: "syndrome-coronarien-aigu",
    sessionId: SCA_R26,
    originalNumber: "Q2",
    text: "Quelles complications précoces peut-on observer après un infarctus du myocarde ?",
    type: "multiple",
    order: 1,
    propositions: props([
      ["a", "Troubles du rythme ventriculaire", true],
      ["b", "Insuffisance cardiaque aiguë", true],
      ["c", "Rupture de paroi libre", true],
      ["d", "Guérison complète immédiate", false],
    ]),
  }),
  question({
    id: "seed-qq-syndrome-coronarien-aigu-4",
    courseId: "syndrome-coronarien-aigu",
    sessionId: SCA_N25,
    originalNumber: "Q1",
    text: "Quel score évalue le risque ischémique dans le SCA non ST+ ?",
    type: "single",
    order: 1,
    propositions: props([
      ["a", "Score de GRACE", true],
      ["b", "Score de Wells", false],
      ["c", "Score CHA₂DS₂-VASc", false],
      ["d", "Score de Genève", false],
    ]),
  }),
  question({
    id: "seed-qq-syndrome-coronarien-aigu-5",
    courseId: "syndrome-coronarien-aigu",
    sessionId: SCA_N25,
    originalNumber: "Q4",
    text: "Concernant les facteurs de risque cardiovasculaire modifiables, quelles propositions sont exactes ?",
    type: "multiple",
    order: 2,
    propositions: props([
      ["a", "Tabagisme actif", true],
      ["b", "Hypertension artérielle", true],
      ["c", "Âge", false],
      ["d", "Dyslipidémie", true],
      ["e", "Sexe masculin", false],
    ]),
  }),
];
