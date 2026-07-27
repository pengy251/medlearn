import { Link } from "@tanstack/react-router";

import { Logo } from "@/components/Logo";
import { INSTAGRAM_URL, NAV_ITEMS, TIKTOK_URL } from "@/lib/navigation";

export function Footer() {
  return (
    <footer className="border-t border-glass-border bg-surface/40">
      <div className="mx-auto grid w-full max-w-7xl gap-12 px-5 py-16 sm:px-8 lg:grid-cols-[1.3fr_repeat(3,1fr)]">
        <div className="space-y-4">
          <Logo />
          <p className="max-w-xs text-sm text-muted-foreground">
            La plateforme d'apprentissage des étudiants en médecine, du premier cours au résidanat.
          </p>
        </div>

        <FooterColumn title="Navigation">
          {NAV_ITEMS.map((item) => (
            <li key={item.to}>
              <Link to={item.to} className="transition-colors hover:text-primary">
                {item.label}
              </Link>
            </li>
          ))}
        </FooterColumn>

        <FooterColumn title="Entreprise">
          <li>
            <span className="cursor-default">À propos</span>
          </li>
          <li>
            <span className="cursor-default">Contact</span>
          </li>
          <li>
            <span className="cursor-default">FAQ</span>
          </li>
        </FooterColumn>

        <div className="space-y-8">
          <FooterColumn title="Légal">
            <li>
              <span className="cursor-default">Politique de confidentialité</span>
            </li>
            <li>
              <span className="cursor-default">Conditions d'utilisation</span>
            </li>
          </FooterColumn>
          <FooterColumn title="Réseaux">
            <li>
              <a
                href={INSTAGRAM_URL}
                target="_blank"
                rel="noreferrer"
                className="transition-colors hover:text-primary"
              >
                Instagram
              </a>
            </li>
            <li>
              <a
                href={TIKTOK_URL}
                target="_blank"
                rel="noreferrer"
                className="transition-colors hover:text-primary"
              >
                TikTok
              </a>
            </li>
          </FooterColumn>
        </div>
      </div>

      <div className="mx-auto flex w-full max-w-7xl flex-col gap-1 border-t border-glass-border px-5 py-6 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:px-8">
        <p>Conçu au Maroc pour les étudiants en médecine.</p>
        <p>© 2026 MedLearn. Tous droits réservés.</p>
      </div>
    </footer>
  );
}

function FooterColumn({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <h3 className="text-sm font-semibold text-foreground">{title}</h3>
      <ul className="mt-4 space-y-3 text-sm text-muted-foreground">{children}</ul>
    </div>
  );
}
