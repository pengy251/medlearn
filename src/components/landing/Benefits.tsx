import { BrainCircuit, FolderTree, HeartPulse, LineChart } from "lucide-react";
import type { LucideIcon } from "lucide-react";

import { Reveal } from "@/components/Reveal";
import { SectionHeading } from "@/components/landing/SectionHeading";

const BENEFITS: Array<{ icon: LucideIcon; title: string; text: string }> = [
  {
    icon: BrainCircuit,
    title: "Apprenez plus efficacement",
    text: "Des contenus clairs, structurés et pensés pour aller à l'essentiel.",
  },
  {
    icon: FolderTree,
    title: "Tout est organisé",
    text: "Semestres, e-books et formations réunis dans une seule interface.",
  },
  {
    icon: HeartPulse,
    title: "Conçu pour les étudiants en médecine",
    text: "Chaque détail suit la réalité du cursus médical.",
  },
  {
    icon: LineChart,
    title: "Suivez votre progression",
    text: "Visualisez votre avancée et gardez le rythme sereinement.",
  },
];

export function Benefits() {
  return (
    <section className="px-5 py-24 sm:px-8">
      <div className="mx-auto w-full max-w-7xl">
        <Reveal>
          <SectionHeading title="Réinventer la manière d'apprendre la médecine." />
        </Reveal>

        <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {BENEFITS.map((benefit, index) => (
            <Reveal key={benefit.title} delay={index * 90}>
              <article className="hover-lift glass-panel h-full rounded-3xl p-6">
                <benefit.icon className="size-5 text-primary" />
                <h3 className="mt-5 font-display text-base font-semibold text-foreground">
                  {benefit.title}
                </h3>
                <p className="mt-2 text-sm text-muted-foreground">{benefit.text}</p>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
