import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/dashboard/parametres")({
  head: () => ({
    meta: [
      { title: "Paramètres — MedLearn" },
      { name: "description", content: "Ajustez vos préférences MedLearn." },
      { property: "og:title", content: "Paramètres — MedLearn" },
      { property: "og:description", content: "Ajustez vos préférences MedLearn." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: ParametresPage,
});

function ParametresPage() {
  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-semibold text-foreground sm:text-3xl">Paramètres</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Personnalisez votre compte, vos notifications et votre confidentialité.
        </p>
      </header>
      <div className="glass-panel rounded-2xl p-6 text-sm text-muted-foreground">
        Les paramètres détaillés seront bientôt disponibles.
      </div>
    </div>
  );
}