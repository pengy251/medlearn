import { createFileRoute } from "@tanstack/react-router";

import { PlaceholderPage } from "@/components/PlaceholderPage";

export const Route = createFileRoute("/clinique")({
  head: () => ({
    meta: [
      { title: "Clinique — MedLearn" },
      { name: "description", content: "La pratique clinique expliquée simplement et clairement." },
      { property: "og:title", content: "Clinique — MedLearn" },
      { property: "og:description", content: "Sémiologie et pratique clinique pas à pas." },
    ],
  }),
  component: () => (
    <PlaceholderPage
      title="Clinique"
      description="La pratique clinique expliquée simplement, du raisonnement à l'examen du patient."
    />
  ),
});
