import { createFileRoute } from "@tanstack/react-router";

import { Hero } from "@/components/landing/Hero";
import { Categories } from "@/components/landing/Categories";
import { PlatformPreview } from "@/components/landing/PlatformPreview";
import { Benefits } from "@/components/landing/Benefits";
import { PaymentSteps } from "@/components/landing/PaymentSteps";
import { FinalCta } from "@/components/landing/FinalCta";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "MedLearn — Réussir ses études de médecine" },
      {
        name: "description",
        content:
          "MedLearn réunit semestres, e-books, formations, clinique et préparation au résidanat dans une plateforme claire et moderne.",
      },
      { property: "og:title", content: "MedLearn — Réussir ses études de médecine" },
      {
        property: "og:description",
        content: "Tout ce dont vous avez besoin pour réussir vos études de médecine.",
      },
    ],
  }),
  component: Index,
});

function Index() {
  return (
    <main>
      <Hero />
      <Categories />
      <PlatformPreview />
      <Benefits />
      <PaymentSteps />
      <FinalCta />
    </main>
  );
}
