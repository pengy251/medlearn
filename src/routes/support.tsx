import { createFileRoute } from "@tanstack/react-router";

import { PlaceholderPage } from "@/components/PlaceholderPage";

export const Route = createFileRoute("/support")({
  head: () => ({
    meta: [
      { title: "Support — MedLearn" },
      { name: "description", content: "Contactez l'équipe MedLearn." },
      { property: "og:title", content: "Support — MedLearn" },
      { property: "og:description", content: "Contactez l'équipe MedLearn." },
    ],
  }),
  component: () => (
    <PlaceholderPage
      title="Support"
      description="Une question ? Notre équipe vous répond rapidement."
    />
  ),
});