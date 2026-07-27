import { BookOpen, GraduationCap, Layers, Library, Stethoscope } from "lucide-react";

import { Reveal } from "@/components/Reveal";
import { SectionHeading } from "@/components/landing/SectionHeading";

/* Contenu temporaire, uniquement pour l'aperçu visuel de la plateforme. */
const SIDEBAR = [
  { label: "Semestres", icon: Layers },
  { label: "E-books", icon: BookOpen },
  { label: "Formations", icon: Library },
  { label: "Clinique", icon: Stethoscope },
  { label: "Internat", icon: GraduationCap },
];

const COURSES = [
  { title: "Anatomie — Membre supérieur", meta: "Semestre 1 · 12 chapitres" },
  { title: "Physiologie cardiovasculaire", meta: "Semestre 3 · 9 chapitres" },
  { title: "Sémiologie respiratoire", meta: "Clinique · 7 modules" },
];

export function PlatformPreview() {
  return (
    <section className="px-5 py-24 sm:px-8">
      <div className="mx-auto w-full max-w-7xl">
        <Reveal>
          <SectionHeading
            title="Une plateforme pensée dans les moindres détails."
            subtitle="Une expérience fluide, moderne et conçue pour les étudiants en médecine."
          />
        </Reveal>

        <Reveal delay={120} className="mt-14">
          <div className="glass-panel overflow-hidden rounded-3xl">
            {/* Barre de navigateur */}
            <div className="flex items-center gap-3 border-b border-glass-border px-4 py-3">
              <div className="flex gap-1.5">
                <span className="size-2.5 rounded-full bg-muted-foreground/30" />
                <span className="size-2.5 rounded-full bg-muted-foreground/30" />
                <span className="size-2.5 rounded-full bg-muted-foreground/30" />
              </div>
              <div className="mx-auto w-full max-w-xs rounded-full border border-glass-border bg-background/40 py-1 text-center text-[0.65rem] text-muted-foreground">
                medlearn.ma/dashboard
              </div>
            </div>

            <div className="grid gap-0 sm:grid-cols-[190px_1fr]">
              <aside className="hidden flex-col gap-1 border-r border-glass-border p-4 sm:flex">
                {SIDEBAR.map((item, i) => (
                  <span
                    key={item.label}
                    className={`flex items-center gap-2 rounded-xl px-3 py-2 text-xs ${
                      i === 0 ? "bg-primary/10 text-primary" : "text-muted-foreground"
                    }`}
                  >
                    <item.icon className="size-3.5" />
                    {item.label}
                  </span>
                ))}
              </aside>

              <div className="space-y-5 p-5 sm:p-7">
                <div>
                  <p className="text-xs text-muted-foreground">Tableau de bord</p>
                  <h3 className="mt-1 font-display text-lg font-semibold text-foreground">
                    Bonjour, Sara
                  </h3>
                </div>

                <div className="grid gap-3 sm:grid-cols-3">
                  {["Cours en cours", "Chapitres terminés", "Prochaine session"].map((label) => (
                    <div key={label} className="rounded-2xl border border-glass-border p-4">
                      <p className="text-[0.65rem] uppercase tracking-[0.14em] text-muted-foreground">
                        {label}
                      </p>
                      <div className="mt-3 h-1.5 w-full rounded-full bg-muted">
                        <div className="h-full w-1/2 rounded-full bg-primary" />
                      </div>
                    </div>
                  ))}
                </div>

                <div className="space-y-2">
                  {COURSES.map((course) => (
                    <div
                      key={course.title}
                      className="flex items-center justify-between rounded-2xl border border-glass-border px-4 py-3"
                    >
                      <div>
                        <p className="text-sm text-foreground">{course.title}</p>
                        <p className="text-[0.7rem] text-muted-foreground">{course.meta}</p>
                      </div>
                      <span className="rounded-full bg-primary/10 px-3 py-1 text-[0.65rem] text-primary">
                        Reprendre
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
