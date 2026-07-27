import { Instagram } from "lucide-react";

import { INSTAGRAM_DM_URL } from "@/lib/navigation";

/** Bouton flottant Instagram, toujours visible en bas à gauche. */
export function InstagramFab() {
  return (
    <a
      href={INSTAGRAM_DM_URL}
      target="_blank"
      rel="noreferrer"
      aria-label="Nous contacter sur Instagram"
      className="group animate-soft-float fixed bottom-5 left-4 z-50 inline-flex size-11 items-center justify-center rounded-full border border-glass-border bg-glass text-primary backdrop-blur-xl transition-all duration-300 hover:scale-105 hover:shadow-[0_14px_36px_-16px_color-mix(in_oklab,var(--primary)_85%,transparent)] sm:bottom-8 sm:left-8 sm:size-12"
    >
      <Instagram className="size-5" />
      <span className="pointer-events-none absolute left-full ml-3 hidden whitespace-nowrap rounded-full border border-glass-border bg-glass px-3 py-1.5 text-xs text-foreground opacity-0 backdrop-blur-xl transition-opacity duration-300 group-hover:opacity-100 sm:block">
        Nous contacter sur Instagram
      </span>
    </a>
  );
}
