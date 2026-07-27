import { Link } from "@tanstack/react-router";
import { ArrowUpRight, BookOpen, GraduationCap, Layers, Library, Stethoscope } from "lucide-react";
import type { LucideIcon } from "lucide-react";

import { Reveal } from "@/components/Reveal";
import { SectionHeading } from "@/components/landing/SectionHeading";
import { NAV_ITEMS, type NavItem } from "@/lib/navigation";

const DESCRIPTIONS: Record<NavItem["to"], { icon: LucideIcon; text: string }> = {
  "/semestres": { icon: Layers, text: "Vos cours et supports organisés semestre par semestre." },
  "/ebooks": { icon: BookOpen, text: "Des ouvrages de référence prêts à consulter." },
  "/formations": { icon: Library, text: "Des parcours guidés pour approfondir chaque matière." },
  "/clinique": { icon: Stethoscope, text: "La pratique clinique expliquée simplement." },
  "/internat-residanat": {
    icon: GraduationCap,
    text: "Préparez les concours avec méthode et sérénité.",
  },
};

export function Categories() {
  return (
    <section id="decouvrir" className="px-5 py-24 sm:px-8">
      <div className="mx-auto w-full max-w-7xl">
        <Reveal>
          <SectionHeading
            title="Tout MedLearn, au même endroit."
            subtitle="Explorez les ressources adaptées à chaque étape de votre parcours médical."
          />
        </Reveal>

        <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-6">
          {NAV_ITEMS.map((item, index) => (
            <Reveal
              key={item.to}
              delay={index * 90}
              className={
                index < 3
                  ? "lg:col-span-2"
                  : index === 3
                    ? "lg:col-span-2 lg:col-start-2"
                    : "lg:col-span-2"
              }
            >
              <CategoryCard item={item} />
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

function CategoryCard({ item }: { item: NavItem }) {
  const { icon: Icon, text } = DESCRIPTIONS[item.to];
  return (
    <Link
      to={item.to}
      className="group hover-lift glass-panel flex h-full flex-col justify-between rounded-3xl p-6"
    >
      <div>
        <span className="inline-flex size-10 items-center justify-center rounded-2xl bg-primary/10 text-primary">
          <Icon className="size-5" />
        </span>
        <h3 className="mt-5 font-display text-lg font-semibold text-foreground">{item.label}</h3>
        <p className="mt-2 text-sm text-muted-foreground">{text}</p>
      </div>
      <span className="mt-6 inline-flex items-center gap-2 text-sm text-primary">
        Explorer
        <ArrowUpRight className="size-4 transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-0.5" />
      </span>
    </Link>
  );
}
