import { Link } from "@tanstack/react-router";

/** MedLearn logo: cyan circle with a white stethoscope, always linking home. */
export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <Link to="/" aria-label="MedLearn — retour à l'accueil" className="group flex items-center gap-3">
      <span className="animate-logo-sway relative inline-flex size-10 items-center justify-center rounded-full bg-primary shadow-[0_8px_28px_-12px_color-mix(in_oklab,var(--primary)_80%,transparent)] transition-transform duration-500 group-hover:scale-105">
        <StethoscopeMark className="size-5 text-primary-foreground" />
      </span>
      {!compact && (
        <span className="font-display text-lg font-semibold tracking-tight">
          <span className="text-foreground">Med</span>
          <span className="text-primary">Learn</span>
        </span>
      )}
    </Link>
  );
}

function StethoscopeMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
      <path
        d="M5 3v5a4 4 0 0 0 8 0V3"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <path
        d="M9 12v3a5 5 0 0 0 5 5h1a4 4 0 0 0 4-4v-3"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <circle cx="19" cy="9" r="2" stroke="currentColor" strokeWidth="1.8" />
    </svg>
  );
}
