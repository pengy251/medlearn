import { Reveal } from "@/components/Reveal";
import { SectionHeading } from "@/components/landing/SectionHeading";
import { INSTAGRAM_DM_URL } from "@/lib/navigation";

const STEPS = [
  { title: "Choisissez votre produit", text: "Sélectionnez le contenu qui correspond à vos besoins." },
  {
    title: "Effectuez votre paiement puis envoyez la capture dans les DM Instagram",
    text: "Une simple capture d'écran suffit pour lancer la vérification.",
  },
  { title: "Accès activé sous 24 h", text: "Votre compte est débloqué et vos contenus disponibles." },
];

export function PaymentSteps() {
  return (
    <section className="px-5 py-24 sm:px-8">
      <div className="mx-auto w-full max-w-5xl">
        <Reveal>
          <SectionHeading
            title="Commencer est simple."
            subtitle="Accédez à vos contenus en seulement 3 étapes."
          />
        </Reveal>

        <ol className="mt-14 grid gap-5 md:grid-cols-3">
          {STEPS.map((step, index) => (
            <Reveal key={step.title} delay={index * 100} as="li">
              <div className="glass-panel h-full rounded-3xl p-6">
                <span className="font-display text-sm text-primary">0{index + 1}</span>
                <h3 className="mt-4 font-display text-base font-semibold text-foreground">
                  {step.title}
                </h3>
                <p className="mt-2 text-sm text-muted-foreground">{step.text}</p>
              </div>
            </Reveal>
          ))}
        </ol>

        <Reveal delay={120}>
          <p className="mt-10 text-center text-sm text-muted-foreground">
            Une question ? Notre équipe est disponible sur{" "}
            <a
              href={INSTAGRAM_DM_URL}
              target="_blank"
              rel="noreferrer"
              className="text-primary transition-opacity hover:opacity-80"
            >
              Instagram
            </a>
            .
          </p>
        </Reveal>
      </div>
    </section>
  );
}
