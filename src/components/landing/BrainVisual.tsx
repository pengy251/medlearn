import { useEffect, useMemo, useState } from "react";

import { cn } from "@/lib/utils";
import brainImage from "@/assets/brain-3d.png";

/**
 * Courbes organiques suivant approximativement les sillons du cerveau
 * (jamais rectilignes, jamais symétriques). Chaque trajet est parcouru
 * par un point lumineux cyan suivi d'une traînée qui s'estompe.
 */
const PATHWAYS: { d: string; dur: number; delay: number }[] = [
  { d: "M 24 38 C 30 30, 38 42, 44 34 S 58 40, 66 32", dur: 7.4, delay: 0 },
  { d: "M 32 60 C 38 54, 46 68, 54 62 S 68 56, 74 66", dur: 8.1, delay: 1.6 },
  { d: "M 44 22 C 48 32, 42 42, 50 50 S 60 62, 54 74", dur: 7.8, delay: 3.1 },
  { d: "M 52 30 C 46 40, 56 48, 50 58 S 44 70, 52 78", dur: 6.9, delay: 0.9 },
  { d: "M 66 44 C 60 52, 70 58, 62 66 S 54 72, 60 80", dur: 8.4, delay: 2.4 },
  { d: "M 34 46 C 42 52, 32 60, 40 68 S 46 76, 42 82", dur: 7.2, delay: 4.0 },
  { d: "M 38 28 C 44 36, 40 46, 48 54", dur: 6.6, delay: 5.2 },
  { d: "M 62 36 C 56 44, 64 52, 58 62", dur: 7.6, delay: 3.7 },
];

/**
 * Scène 3D : cerveau humain vu de dessus, flottement très lent
 * et quelques influx nerveux cyan discrets.
 * `boosted` accélère brièvement les influx (clic sur le CTA principal).
 */
export function BrainVisual({ boosted = false }: { boosted?: boolean }) {
  const [hovered, setHovered] = useState(false);
  const heartRate = useScriptedValue({
    idle: [72],
    sequence: [72, 73, 74, 73, 72],
    stepMs: 200,
    trigger: boosted,
  });
  const spo2 = useScriptedValue({
    idle: [98],
    sequence: [98, 99, 98],
    stepMs: 330,
    trigger: boosted,
  });

  // Nombre d'influx actifs : 4 au repos, 5 au survol, 7 pendant le boost.
  // Vitesse : légèrement plus rapide au survol, franchement accélérée au clic.
  const activeCount = boosted ? 7 : hovered ? 5 : 4;
  const speedFactor = boosted ? 0.45 : hovered ? 0.85 : 1;
  const glowBoost = hovered && !boosted ? 1.15 : 1;

  // Clé pour redémarrer proprement les animations SMIL quand l'état change.
  const runKey = `${boosted ? "b" : hovered ? "h" : "n"}-${activeCount}`;
  const active = useMemo(() => PATHWAYS.slice(0, activeCount), [activeCount]);

  return (
    <div
      data-brain-slot
      className="relative mx-auto aspect-square w-full max-w-[440px]"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {/* Halo cyan extrêmement subtil derrière le cerveau */}
      <div
        className="pointer-events-none absolute inset-[12%] rounded-full bg-primary/[0.06] blur-[110px]"
        aria-hidden="true"
      />

      {/* Ombre de contact très douce sous le cerveau */}
      <div
        className="pointer-events-none absolute inset-x-[18%] bottom-[8%] h-8 rounded-[50%] bg-black/40 blur-2xl"
        aria-hidden="true"
      />

      <div className="animate-brain-float absolute inset-[4%]">
        <img
          src={brainImage}
          alt="Rendu 3D d'un cerveau humain vu de dessus"
          width={1024}
          height={1024}
          className="size-full object-contain drop-shadow-[0_40px_60px_rgba(0,0,0,0.5)]"
        />

        <svg
          key={runKey}
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-0 size-full transition-opacity duration-500"
          style={{ opacity: glowBoost }}
          aria-hidden="true"
        >
          <defs>
            {active.map((p, i) => (
              <path id={`neural-path-${i}`} key={i} d={p.d} />
            ))}
          </defs>
          {active.map((p, i) => {
            const dur = (p.dur * speedFactor).toFixed(2);
            // Une "comète" = tête vive + 4 points de traînée décalés dans le temps.
            const trail = [
              { r: 0.9, o: 0.95, off: 0 },
              { r: 0.75, o: 0.55, off: 0.22 },
              { r: 0.6, o: 0.3, off: 0.45 },
              { r: 0.5, o: 0.18, off: 0.7 },
              { r: 0.4, o: 0.1, off: 0.95 },
            ];
            return (
              <g
                key={i}
                style={{ filter: "drop-shadow(0 0 1.6px var(--primary))" }}
              >
                {trail.map((t, k) => (
                  <circle
                    key={k}
                    r={t.r}
                    fill="var(--primary)"
                    fillOpacity={t.o}
                  >
                    <animateMotion
                      dur={`${dur}s`}
                      begin={`${(p.delay + t.off).toFixed(2)}s`}
                      repeatCount="indefinite"
                      rotate="auto"
                      calcMode="spline"
                      keyTimes="0;1"
                      keySplines="0.42 0 0.58 1"
                    >
                      <mpath href={`#neural-path-${i}`} />
                    </animateMotion>
                    <animate
                      attributeName="fill-opacity"
                      values={`0;${t.o};${t.o};0`}
                      keyTimes="0;0.15;0.85;1"
                      dur={`${dur}s`}
                      begin={`${(p.delay + t.off).toFixed(2)}s`}
                      repeatCount="indefinite"
                    />
                  </circle>
                ))}
              </g>
            );
          })}
        </svg>
      </div>

      <MetricCard
        label="Heart Rate"
        value={heartRate}
        unit="BPM"
        className="left-0 top-12 sm:-left-2"
      />
      <MetricCard
        label="SpO₂"
        value={spo2}
        unit="%"
        className="bottom-16 right-0 sm:-right-2"
      />
    </div>
  );
}

/** Valeur statique au repos ; joue une séquence scriptée quand `trigger` passe à true. */
function useScriptedValue({
  idle,
  sequence,
  stepMs,
  trigger,
}: {
  idle: number[];
  sequence: number[];
  stepMs: number;
  trigger: boolean;
}) {
  const [value, setValue] = useState<number>(idle[0]);

  useEffect(() => {
    if (!trigger) return;
    let cancelled = false;
    const timers: number[] = [];
    sequence.forEach((v, i) => {
      timers.push(
        window.setTimeout(() => {
          if (!cancelled) setValue(v);
        }, i * stepMs),
      );
    });
    return () => {
      cancelled = true;
      timers.forEach((t) => window.clearTimeout(t));
    };
  }, [trigger, stepMs, sequence]);

  return String(value);
}

function MetricCard({
  label,
  value,
  unit,
  className,
}: {
  label: string;
  value: string;
  unit: string;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "glass-panel animate-soft-float absolute rounded-2xl px-4 py-3 text-left",
        className,
      )}
    >
      <p className="text-[0.65rem] uppercase tracking-[0.16em] text-muted-foreground">{label}</p>
      <p className="mt-1 font-display text-lg font-semibold text-foreground">
        {value} <span className="text-xs font-normal text-primary">{unit}</span>
      </p>
    </div>
  );
}
