import { Link } from "@tanstack/react-router";

import { Card, Badge } from "./AdminUI";
import { ItemActions } from "./ItemActions";
import type { TreeExam } from "@/lib/admin-exams";

/** Clickable card for a full exam (mock or locally created). */
export function ExamCard({
  exam,
  semesterSlug,
  moduleSlug,
  onDelete,
}: {
  exam: TreeExam;
  semesterSlug: string;
  moduleSlug: string;
  onDelete?: () => void;
}) {
  const count = exam.selectedQuestionIds.length || exam.questionCount;
  return (
    <Card className="transition focus-within:border-primary hover:border-primary/60">
      <Link
        to="/admin/semestres/$semesterId/modules/$moduleId/examens/$examId"
        params={{ semesterId: semesterSlug, moduleId: moduleSlug, examId: exam.slug }}
        aria-label={`Ouvrir l'examen ${exam.title}`}
        className="block cursor-pointer rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-primary"
      >
        <div className="flex items-start justify-between gap-3">
          <p className="font-medium">{exam.title}</p>
          <Badge tone={exam.status === "published" ? "success" : "warn"}>
            {exam.status === "published" ? "Publié" : "Brouillon"}
          </Badge>
        </div>
        <p className="mt-1 text-xs text-muted-foreground">
          {exam.sessionType} {exam.year} · {count} question{count > 1 ? "s" : ""} · {exam.timerMinutes} min
        </p>
        {exam.updatedAt && (
          <p className="mt-1 text-xs text-muted-foreground">
            Mis à jour le {new Date(exam.updatedAt).toLocaleDateString("fr-FR")}
          </p>
        )}
      </Link>
      {onDelete && <ItemActions onDelete={onDelete} />}
    </Card>
  );
}
