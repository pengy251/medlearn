import { createFileRoute } from "@tanstack/react-router";

import { PlaceholderPage } from "@/components/PlaceholderPage";

export const Route = createFileRoute("/achats")({
  head: () => ({
    meta: [
      { title: "Mes achats — MedLearn" },
      { name: "description", content: "Consultez vos achats MedLearn." },
      { property: "og:title", content: "Mes achats — MedLearn" },
      { property: "og:description", content: "Consultez vos achats MedLearn." },
    ],
  }),
  component: () => (
    <PlaceholderPage
      title="Mes achats"
      description="Vos e-books, formations et abonnements apparaîtront ici."
    />
  ),
});