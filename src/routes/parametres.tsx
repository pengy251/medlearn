import { createFileRoute } from "@tanstack/react-router";

import { PlaceholderPage } from "@/components/PlaceholderPage";

export const Route = createFileRoute("/parametres")({
  head: () => ({
    meta: [
      { title: "Paramètres — MedLearn" },
      { name: "description", content: "Ajustez vos préférences MedLearn." },
      { property: "og:title", content: "Paramètres — MedLearn" },
      { property: "og:description", content: "Ajustez vos préférences MedLearn." },
    ],
  }),
  component: () => (
    <PlaceholderPage
      title="Paramètres"
      description="Personnalisez votre compte, vos notifications et votre confidentialité."
    />
  ),
});