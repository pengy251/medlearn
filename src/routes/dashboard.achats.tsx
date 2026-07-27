import { createFileRoute, Link } from "@tanstack/react-router";
import { BookOpen, Layers, Library } from "lucide-react";

import { PURCHASED } from "@/lib/dashboard-data";

export const Route = createFileRoute("/dashboard/achats")({
  head: () => ({
    meta: [
      { title: "Mes achats — MedLearn" },
      { name: "description", content: "Vos contenus MedLearn activés." },
      { property: "og:title", content: "Mes achats — MedLearn" },
      { property: "og:description", content: "Vos contenus MedLearn activés." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AchatsPage,
});

function AchatsPage() {
  const items = [
    { label: `${PURCHASED.semesters} semestres actifs`, to: "/semestres", cta: "Voir mes semestres", icon: Layers },
    { label: `${PURCHASED.ebooks} e-books`, to: "/ebooks", cta: "Voir mes e-books", icon: BookOpen },
    { label: `${PURCHASED.formations} formation`, to: "/formations", cta: "Voir mes formations", icon: Library },
  ] as const;
  const empty = PURCHASED.semesters + PURCHASED.ebooks + PURCHASED.formations === 0;
  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-semibold text-foreground sm:text-3xl">Mes achats</h1>
        <p className="mt-2 text-sm text-muted-foreground">Vos contenus MedLearn activés.</p>
      </header>
      {empty ? (
        <div className="glass-panel rounded-2xl p-8 text-center">
          <p className="font-medium">Aucun contenu activé</p>
          <p className="mt-1 text-sm text-muted-foreground">
            Explorez les semestres, e-books et formations disponibles.
          </p>
          <Link
            to="/semestres"
            className="mt-5 inline-flex items-center justify-center rounded-full bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground"
          >
            Explorer MedLearn
          </Link>
        </div>
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((it) => (
            <li key={it.to} className="glass-panel flex items-center gap-3 rounded-2xl p-5">
              <span className="inline-flex size-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <it.icon className="size-5" strokeWidth={1.75} />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium text-foreground">{it.label}</p>
                <Link to={it.to} className="text-xs text-primary hover:underline">
                  {it.cta}
                </Link>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}