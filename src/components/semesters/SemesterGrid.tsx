import { Reveal } from "@/components/Reveal";
import { SemesterCard } from "@/components/semesters/SemesterCard";
import type { Semester } from "@/lib/semesters";

export function SemesterGrid({
  semesters,
  onOpen,
}: {
  semesters: Semester[];
  onOpen: (s: Semester) => void;
}) {
  return (
    <div className="mx-auto grid w-full max-w-6xl grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-6 lg:grid-cols-4">
      {semesters.map((s, i) => {
        // Center last row when there are 10 items on a 4-col grid: S9 (index 8), S10 (index 9)
        const isS9 = i === 8;
        const isS10 = i === 9;
        return (
          <Reveal
            key={s.id}
            delay={(i % 4) * 80 + Math.floor(i / 4) * 40}
            className={
              isS9
                ? "lg:col-start-2"
                : isS10
                  ? "lg:col-start-3"
                  : undefined
            }
          >
            <SemesterCard semester={s} onOpen={onOpen} />
          </Reveal>
        );
      })}
    </div>
  );
}