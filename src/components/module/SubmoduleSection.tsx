import { Reveal } from "@/components/Reveal";
import type { Course, Submodule } from "@/lib/courses";
import { CourseCard } from "./CourseCard";

type Props = {
  submodule: Submodule;
  courses: Course[];
  semesterId: string;
  moduleId: string;
  expandedId: string | null;
  onToggle: (courseId: string) => void;
  onQcmReset?: () => void;
};

export function SubmoduleSection({
  submodule,
  courses,
  semesterId,
  moduleId,
  expandedId,
  onToggle,
  onQcmReset,
}: Props) {
  return (
    <section
      id={`sub-${submodule.id}`}
      aria-labelledby={`sub-title-${submodule.id}`}
      className="scroll-mt-28"
    >
      <header className="mb-6">
        <p className="text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
          Sous-module
        </p>
        <h2
          id={`sub-title-${submodule.id}`}
          className="mt-1.5 text-xl font-semibold text-foreground sm:text-2xl"
        >
          {submodule.title}
        </h2>
        {(submodule.description || courses.length > 0) && (
          <p className="mt-2 text-sm text-muted-foreground">
            {submodule.description}
            {submodule.description && courses.length > 0 ? " · " : ""}
            {courses.length > 0
              ? `${courses.length} cours`
              : ""}
          </p>
        )}
      </header>

      {courses.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-glass-border bg-card/40 p-8 text-center text-sm text-muted-foreground">
          Aucun cours disponible dans ce sous-module.
        </div>
      ) : (
        <div className="grid w-full min-w-0 grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
          {courses.map((c, i) => (
            <Reveal
              key={c.id}
              delay={i * 60}
              className={
                expandedId === c.id
                  ? "min-w-0 sm:col-span-2"
                  : "min-w-0"
              }
            >
              <CourseCard
                course={c}
                semesterId={semesterId}
                moduleId={moduleId}
                expanded={expandedId === c.id}
                onToggle={() => onToggle(c.id)}
                onQcmReset={onQcmReset}
              />
            </Reveal>
          ))}
        </div>

      )}
    </section>
  );
}