import { createFileRoute } from "@tanstack/react-router";

import { PlaceholderPage } from "@/components/PlaceholderPage";

export const Route = createFileRoute("/internat-residanat")({
  head: () => ({
    meta: [
      { title: "Internat / Résidanat — MedLearn" },
      { name: "description", content: "Préparez les concours d'internat et de résidanat avec méthode." },
      { property: "og:title", content: "Internat / Résidanat — MedLearn" },
      { property: "og:description", content: "Une préparation structurée aux concours médicaux." },
    ],
  }),
  component: () => (
    <PlaceholderPage
      title="Internat / Résidanat"
      description="Une préparation structurée aux concours, pour aborder l'internat et le résidanat sereinement."
    />
  ),
});
