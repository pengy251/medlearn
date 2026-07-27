import { Link, createFileRoute, useNavigate } from "@tanstack/react-router";
import { LogOut } from "lucide-react";
import type { ReactNode } from "react";

import { signOutEverywhere } from "@/lib/session";
import { useAuthUser } from "@/lib/auth-state";
import { useSettings, type ThemeMode } from "@/lib/settings";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/parametres")({
  head: () => ({
    meta: [
      { title: "Paramètres — MedLearn" },
      { name: "description", content: "Thème, langue, préférences d'étude, notifications et confidentialité MedLearn." },
      { property: "og:title", content: "Paramètres — MedLearn" },
      { property: "og:description", content: "Thème, langue, préférences d'étude et notifications MedLearn." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: SettingsPage,
});

function Section({ title, description, children }: { title: string; description?: string; children: ReactNode }) {
  return (
    <section className="rounded-2xl border border-glass-border bg-glass p-6 backdrop-blur-md">
      <h2 className="text-base font-semibold">{title}</h2>
      {description && <p className="mt-1 text-sm text-muted-foreground">{description}</p>}
      <div className="mt-4 space-y-3">{children}</div>
    </section>
  );
}

function Toggle({
  label,
  checked,
  onChange,
  disabled,
  hint,
}: {
  label: string;
  checked: boolean;
  onChange: (v: boolean) => void;
  disabled?: boolean;
  hint?: string;
}) {
  return (
    <div className="flex items-center justify-between gap-4">
      <div>
        <p className="text-sm text-foreground">{label}</p>
        {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        disabled={disabled}
        onClick={() => onChange(!checked)}
        className={cn(
          "relative h-6 w-11 shrink-0 rounded-full border transition disabled:opacity-50",
          checked ? "border-primary bg-primary/80" : "border-glass-border bg-glass",
        )}
      >
        <span
          className={cn(
            "absolute top-0.5 size-5 rounded-full bg-background transition-all",
            checked ? "left-[1.375rem]" : "left-0.5",
          )}
        />
      </button>
    </div>
  );
}

function Choice({
  options,
  value,
  onChange,
}: {
  options: { value: string; label: string; disabled?: boolean }[];
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <div className="flex flex-wrap gap-2">
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          disabled={o.disabled}
          aria-pressed={value === o.value}
          onClick={() => onChange(o.value)}
          className={cn(
            "rounded-full border px-4 py-2 text-sm transition disabled:cursor-not-allowed disabled:opacity-50",
            value === o.value
              ? "border-primary bg-primary/10 text-primary"
              : "border-glass-border bg-glass text-muted-foreground hover:text-foreground",
          )}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

function SettingsPage() {
  const { settings, update } = useSettings();
  const { signOut: _signOut } = useAuthUser();
  const navigate = useNavigate();

  return (
    <main className="w-full px-5 pb-20 pt-28 sm:px-8 sm:pt-32">
      <div className="mx-auto w-full max-w-3xl">
        <h1 className="text-2xl font-semibold sm:text-3xl">Paramètres</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Personnalisez votre expérience MedLearn. Ces préférences sont enregistrées sur cet appareil.
        </p>

        <div className="mt-8 space-y-4">
          <Section title="Apparence" description="Choisissez le thème de l'interface.">
            <Choice
              value={settings.theme}
              onChange={(v) => update({ theme: v as ThemeMode })}
              options={[
                { value: "system", label: "Système" },
                { value: "light", label: "Clair" },
                { value: "dark", label: "Sombre" },
              ]}
            />
          </Section>

          <Section title="Langue" description="Le français est la seule langue active pour la V1.">
            <Choice
              value={settings.language}
              onChange={(v) => update({ language: v as "fr" | "ar" })}
              options={[
                { value: "fr", label: "Français" },
                { value: "ar", label: "العربية (bientôt)", disabled: true },
              ]}
            />
          </Section>

          <Section title="Préférences d'étude">
            <Toggle
              label="Reprendre le dernier contenu consulté"
              checked={settings.restoreLastContent}
              onChange={(v) => update({ restoreLastContent: v })}
            />
            <Toggle
              label="Mémoriser la page du PDF"
              checked={settings.rememberPdfPage}
              onChange={(v) => update({ rememberPdfPage: v })}
            />
            <Toggle
              label="Mémoriser la position des vidéos"
              checked={settings.rememberVideoPosition}
              onChange={(v) => update({ rememberVideoPosition: v })}
            />
            <Toggle
              label="Mémoriser les réponses aux QCM"
              checked={settings.rememberQcmAnswers}
              onChange={(v) => update({ rememberQcmAnswers: v })}
            />
          </Section>

          <Section title="Notifications">
            <Toggle
              label="Accès activé"
              hint="Recevoir une alerte quand un accès est activé sur votre compte."
              checked={settings.notifyAccessActivated}
              onChange={(v) => update({ notifyAccessActivated: v })}
            />
            <Toggle
              label="Nouveau contenu ajouté"
              checked={settings.notifyNewContent}
              onChange={(v) => update({ notifyNewContent: v })}
            />
            <Toggle
              label="Annonces de la plateforme"
              checked={settings.notifyAnnouncements}
              onChange={(v) => update({ notifyAnnouncements: v })}
            />
          </Section>

          <Section title="Confidentialité">
            <p className="text-sm text-muted-foreground">
              MedLearn ne conserve que les informations nécessaires à votre parcours d'étude : identité de
              connexion Google, faculté, année et progression pédagogique. Aucune donnée n'est revendue à des
              tiers.
            </p>
            <Link to="/support" className="inline-block text-sm text-primary hover:underline">
              Politique de confidentialité (bientôt disponible)
            </Link>
          </Section>

          <Section title="Compte">
            <button
              type="button"
              onClick={() => {
                signOutEverywhere();
                navigate({ to: "/", replace: true });
              }}
              className="inline-flex items-center gap-2 rounded-full border border-destructive/40 bg-destructive/10 px-5 py-2.5 text-sm text-destructive transition hover:bg-destructive/20"
            >
              <LogOut className="size-4" /> Déconnexion
            </button>
          </Section>
        </div>
      </div>
    </main>
  );
}
