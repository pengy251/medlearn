import { ArrowRight } from "lucide-react";

import { ActionLink } from "@/components/ActionButton";
import { Reveal } from "@/components/Reveal";

export function FinalCta() {
  return (
    <section className="px-5 pb-28 pt-10 sm:px-8">
      <Reveal className="mx-auto w-full max-w-5xl">
        <div className="glass-panel relative overflow-hidden rounded-[2rem] px-6 py-16 text-center sm:px-14">
          <div className="pointer-events-none absolute -bottom-32 left-1/2 size-[28rem] -translate-x-1/2 rounded-full bg-primary/10 blur-[120px]" />
          <div className="relative">
            <h2 className="mx-auto max-w-2xl text-2xl font-semibold text-foreground sm:text-3xl">
              Prêt à transformer votre façon de réviser ?
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-sm text-muted-foreground sm:text-base">
              Rejoignez MedLearn et construisez vos connaissances, une connexion à la fois.
            </p>
            <div className="mt-9 flex flex-wrap justify-center gap-3">
              <ActionLink to="/inscription" size="lg">
                Commencer maintenant
                <ArrowRight className="size-4" />
              </ActionLink>
              <ActionLink to="/semestres" size="lg" variant="ghost">
                Explorer la plateforme
              </ActionLink>
            </div>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
