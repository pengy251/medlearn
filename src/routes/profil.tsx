import { createFileRoute } from "@tanstack/react-router";

import { PlaceholderPage } from "@/components/PlaceholderPage";

export const Route = createFileRoute("/profil")({
  head: () => ({
    meta: [
      { title: "Mon profil — MedLearn" },
      { name: "description", content: "Gérez votre profil MedLearn." },
      { property: "og:title", content: "Mon profil — MedLearn" },
      { property: "og:description", content: "Gérez votre profil MedLearn." },
    ],
  }),
  component: () => (
    <PlaceholderPage
      title="Mon profil"
      description="Retrouvez et modifiez vos informations personnelles bientôt."
    />
  ),
});