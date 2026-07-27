import { useEffect, useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { ArrowRight, Sparkles } from "lucide-react";

import { ActionButton } from "@/components/ActionButton";
import { BrainVisual } from "@/components/landing/BrainVisual";

export function Hero() {
  const navigate = useNavigate();
  const [boosted, setBoosted] = useState(false);
  const [scrollY, setScrollY] = useState(0);

  useEffect(() => {
    let raf = 0;
    const onScroll = () => {
      if (raf) return;
      raf = window.requestAnimationFrame(() => {
        setScrollY(window.scrollY);
        raf = 0;
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (raf) window.cancelAnimationFrame(raf);
    };
  }, []);

  // Clamp parallax so it stays subtle even on long scrolls.
  const p = Math.min(scrollY, 600);
  const headlineY = -p * 0.18;
  const subtitleY = -p * 0.12;
  const buttonsY = -p * 0.1;
  const brainY = -p * 0.14;
  const glowOpacity = Math.max(0, 1 - p / 380);

  /** Accélère les connexions neuronales ~1s avant la navigation. */
  const handleStart = () => {
    setBoosted(true);
    window.setTimeout(() => {
      setBoosted(false);
      navigate({ to: "/inscription" });
    }, 1000);
  };

  return (
    <section className="relative overflow-hidden px-5 pb-24 pt-32 sm:px-8 sm:pt-40">
      <div
        className="pointer-events-none absolute -top-40 left-1/2 size-[36rem] rounded-full bg-primary/10 blur-[140px] will-change-[opacity,transform]"
        style={{ opacity: glowOpacity, transform: `translate3d(-50%, ${brainY * 0.6}px, 0)` }}
      />
      <div className="relative mx-auto grid w-full max-w-7xl items-center gap-16 lg:grid-cols-2">
        <div
          className="will-change-transform"
          style={{ transform: `translate3d(0, ${headlineY}px, 0)` }}
        >
          <span className="glass-panel inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-xs text-muted-foreground">
            <Sparkles className="size-3.5 text-primary" />
            Plateforme médicale n°1 au Maroc
          </span>

          <h1 className="mt-7 max-w-2xl text-3xl font-semibold leading-[1.15] text-foreground sm:text-4xl lg:text-[2.9rem]">
            La plateforme qui accompagne chaque étudiant en médecine du premier cours jusqu'au{" "}
            <span className="text-primary">résidanat</span>.
          </h1>

          <p
            className="mt-6 max-w-lg text-base text-muted-foreground will-change-transform"
            style={{ transform: `translate3d(0, ${subtitleY - headlineY}px, 0)` }}
          >
            Tout ce dont vous avez besoin pour réussir vos études de médecine.
          </p>

          <div
            className="mt-10 flex flex-wrap gap-3 will-change-transform"
            style={{ transform: `translate3d(0, ${buttonsY - headlineY}px, 0)` }}
          >
            <ActionButton size="lg" onClick={handleStart}>
              Commencer maintenant
              <ArrowRight className="size-4" />
            </ActionButton>
            <ActionButton
              size="lg"
              variant="ghost"
              onClick={() =>
                document.getElementById("decouvrir")?.scrollIntoView({ behavior: "smooth" })
              }
            >
              Découvrir MedLearn
            </ActionButton>
          </div>
        </div>

        <div
          className="will-change-transform"
          style={{ transform: `translate3d(0, ${brainY}px, 0)` }}
        >
          <BrainVisual boosted={boosted} />
        </div>
      </div>
    </section>
  );
}
