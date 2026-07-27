import type { QcmQuestion } from "./qcm";

export type QuestionStatus = "correct" | "wrong" | "partial" | "unanswered";

export function getQuestionStatus(q: QcmQuestion, selected: string[] | undefined): QuestionStatus {
  if (!selected || selected.length === 0) return "unanswered";
  const sel = new Set(selected);
  const correctIds = q.propositions.filter((p) => p.isCorrect).map((p) => p.id);
  const correctSet = new Set(correctIds);
  const selectedCorrect = [...sel].filter((id) => correctSet.has(id)).length;
  const selectedWrong = [...sel].filter((id) => !correctSet.has(id)).length;
  const missedCorrect = correctIds.filter((id) => !sel.has(id)).length;
  if (selectedCorrect === correctIds.length && selectedWrong === 0) return "correct";
  if (selectedCorrect === 0) return "wrong";
  if (missedCorrect > 0 || selectedWrong > 0) return "partial";
  return "correct";
}

export function computeScore(questions: QcmQuestion[], answers: Record<string, string[]>) {
  let correct = 0;
  for (const q of questions) {
    if (getQuestionStatus(q, answers[q.id] ?? []) === "correct") correct += 1;
  }
  return { correct, total: questions.length };
}

export function formatDurationHuman(ms: number) {
  const totalMin = Math.floor(Math.max(0, ms) / 60000);
  const h = Math.floor(totalMin / 60);
  const m = totalMin % 60;
  if (h > 0) return `${h} h ${m.toString().padStart(2, "0")}`;
  return `${m} min`;
}