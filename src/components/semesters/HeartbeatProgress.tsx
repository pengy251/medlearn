import { useEffect, useState } from "react";

import { cn } from "@/lib/utils";

/**
 * Progression inspirée d'un tracé d'ECG. Reste calme, s'accélère brièvement
 * quand `boosted` est vrai.
 */
export function HeartbeatProgress({
  value,
  boosted = false,
  className,
}: {
  value: number;
  boosted?: boolean;
  className?: string;
}) {
  const clamped = Math.max(0, Math.min(100, value));
  const bpm = 60 + Math.round((clamped / 100) * 30); // 60–90 BPM feel
  const [pulse, setPulse] = useState(false);

  useEffect(() => {
    if (!boosted) return;
    setPulse(true);
    const t = window.setTimeout(() => setPulse(false), 1000);
    return () => window.clearTimeout(t);
  }, [boosted]);

  const duration = pulse ? "1.1s" : "2.6s";

  return (
    <div className={cn("flex flex-col gap-2", className)}>
      <div className="relative h-8 w-full overflow-hidden rounded-full border border-glass-border bg-secondary/40">
        <div
          className="absolute inset-y-0 left-0 bg-primary/15 transition-[width] duration-700 ease-out"
          style={{ width: `${clamped}%` }}
          aria-hidden
        />
        <svg
          viewBox="0 0 200 32"
          preserveAspectRatio="none"
          className="relative h-full w-full"
          aria-hidden
        >
          <path
            d="M0 16 L40 16 L52 16 L58 8 L66 24 L74 6 L82 26 L90 16 L200 16"
            fill="none"
            stroke="color-mix(in oklab, var(--primary) 70%, transparent)"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            style={{
              strokeDasharray: 260,
              strokeDashoffset: 260,
              animation: `heartbeat-sweep ${duration} cubic-bezier(0.4,0,0.2,1) infinite`,
            }}
          />
        </svg>
      </div>
      <div className="flex items-center justify-between text-[11px] text-muted-foreground">
        <span>{clamped} % terminé</span>
        <span className="tabular-nums">{bpm} BPM</span>
      </div>
      <style>{`
        @keyframes heartbeat-sweep {
          0% { stroke-dashoffset: 260; opacity: 0.2; }
          20% { opacity: 0.9; }
          70% { stroke-dashoffset: 0; opacity: 0.9; }
          100% { stroke-dashoffset: -260; opacity: 0.2; }
        }
      `}</style>
    </div>
  );
}