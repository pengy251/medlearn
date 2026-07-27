import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { Check, Lock } from "lucide-react";
import { useEffect, useState } from "react";

import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useAuthUser } from "@/lib/auth-state";
import { FACULTIES, YEARS, useProfile } from "@/lib/profile";

export const Route = createFileRoute("/profil")({
  head: () => ({
    meta: [
      { title: "Mon profil — MedLearn" },
      { name: "description", content: "Consultez et modifiez vos informations MedLearn : nom, faculté et année d'étude." },
      { property: "og:title", content: "Mon profil — MedLearn" },
      { property: "og:description", content: "Consultez et modifiez vos informations MedLearn." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: ProfilePage,
});

const inputCls =
  "w-full rounded-xl border border-glass-border bg-glass px-3.5 py-2.5 text-sm text-foreground outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/30";

function ProfilePage() {
  const { user, ready: authReady } = useAuthUser();
  const { profile, save } = useProfile();
  const navigate = useNavigate();

  const [username, setUsername] = useState(profile.username);
  const [faculty, setFaculty] = useState(profile.faculty);
  const [year, setYear] = useState(profile.year);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    setUsername(profile.username);
    setFaculty(profile.faculty);
    setYear(profile.year);
  }, [profile.username, profile.faculty, profile.year]);

  useEffect(() => {
    if (authReady && !user) navigate({ to: "/connexion", replace: true });
  }, [authReady, user, navigate]);

  const dirty = username !== profile.username || faculty !== profile.faculty || year !== profile.year;

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Temporary local development persistence — replace with Supabase.
    save({ username, faculty, year });
    setSaved(true);
    window.setTimeout(() => setSaved(false), 3000);
  };

  return (
    <main className="w-full px-5 pb-20 pt-28 sm:px-8 sm:pt-32">
      <div className="mx-auto w-full max-w-3xl">
        <header className="flex flex-col items-center gap-4 text-center sm:flex-row sm:text-left">
          <img
            src={profile.avatarUrl ?? ""}
            alt={`Avatar de ${profile.username}`}
            width={80}
            height={80}
            loading="lazy"
            className="size-20 rounded-full border border-glass-border object-cover"
          />
          <div>
            <h1 className="text-2xl font-semibold sm:text-3xl">{profile.username}</h1>
            <p className="mt-1 text-sm text-muted-foreground">{profile.email}</p>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Inscrit depuis le {profile.registeredAt}
            </p>
          </div>
        </header>

        <form
          onSubmit={onSubmit}
          className="mt-8 space-y-5 rounded-2xl border border-glass-border bg-glass p-6 backdrop-blur-md"
        >
          <h2 className="text-sm font-medium uppercase tracking-[0.14em] text-muted-foreground">
            Informations personnelles
          </h2>

          <label className="flex flex-col gap-1.5 text-sm">
            <span className="text-xs font-medium uppercase tracking-[0.12em] text-muted-foreground">
              Nom d'utilisateur
            </span>
            <input className={inputCls} value={username} onChange={(e) => setUsername(e.target.value)} required />
          </label>

          <label className="flex flex-col gap-1.5 text-sm">
            <span className="text-xs font-medium uppercase tracking-[0.12em] text-muted-foreground">
              Adresse Gmail
            </span>
            <div className="relative">
              <input className={`${inputCls} pr-10 opacity-70`} value={profile.email} readOnly disabled />
              <Lock className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            </div>
            <span className="text-xs text-muted-foreground">
              Gérée par votre compte Google — non modifiable.
            </span>
          </label>

          <label className="flex flex-col gap-1.5 text-sm">
            <span className="text-xs font-medium uppercase tracking-[0.12em] text-muted-foreground">Faculté</span>
            <Select value={faculty || undefined} onValueChange={setFaculty}>
              <SelectTrigger aria-label="Faculté" className={`${inputCls} h-auto justify-between text-left`}>
                <SelectValue placeholder="Choisir une faculté" />
              </SelectTrigger>
              <SelectContent className="max-h-72 w-[var(--radix-select-trigger-width)] border-glass-border bg-popover text-popover-foreground">
                {[...new Set([faculty, ...FACULTIES])].filter(Boolean).map((f) => (
                  <SelectItem
                    key={f}
                    value={f}
                    className="cursor-pointer text-popover-foreground focus:bg-primary/15 focus:text-primary data-[state=checked]:bg-primary/20 data-[state=checked]:text-primary"
                  >
                    {f}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </label>


          <label className="flex flex-col gap-1.5 text-sm">
            <span className="text-xs font-medium uppercase tracking-[0.12em] text-muted-foreground">
              Année d'étude
            </span>
            <Select value={year || undefined} onValueChange={setYear}>
              <SelectTrigger aria-label="Année d'étude" className={`${inputCls} h-auto justify-between text-left`}>
                <SelectValue placeholder="Choisir une année" />
              </SelectTrigger>
              <SelectContent className="max-h-72 w-[var(--radix-select-trigger-width)] border-glass-border bg-popover text-popover-foreground">
                {[...new Set([year, ...YEARS])].filter(Boolean).map((y) => (
                  <SelectItem
                    key={y}
                    value={y}
                    className="cursor-pointer text-popover-foreground focus:bg-primary/15 focus:text-primary data-[state=checked]:bg-primary/20 data-[state=checked]:text-primary"
                  >
                    {y}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </label>

          {saved && (
            <p
              role="status"
              className="flex items-center gap-2 rounded-xl border border-primary/40 bg-primary/10 px-3.5 py-2.5 text-sm text-primary"
            >
              <Check className="size-4" /> Profil mis à jour
            </p>
          )}

          <div className="flex flex-wrap gap-2 pt-1">
            <button
              type="submit"
              disabled={!dirty}
              className="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground transition hover:-translate-y-0.5 hover:shadow-lg disabled:opacity-50 disabled:hover:translate-y-0"
            >
              Enregistrer les modifications
            </button>
            <button
              type="button"
              disabled={!dirty}
              onClick={() => {
                setUsername(profile.username);
                setFaculty(profile.faculty);
                setYear(profile.year);
              }}
              className="inline-flex items-center gap-2 rounded-full border border-glass-border bg-glass px-5 py-2.5 text-sm text-foreground transition hover:border-primary/50 hover:text-primary disabled:opacity-50"
            >
              Annuler les modifications
            </button>
          </div>
        </form>
      </div>
    </main>
  );
}
