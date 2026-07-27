import { useMemo, useRef, useState, useEffect } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { Check, ChevronDown, Search } from "lucide-react";

import { ActionButton } from "@/components/ActionButton";
import { Logo } from "@/components/Logo";
import { setAuthUser } from "@/lib/auth-state";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/bienvenue")({
  head: () => ({
    meta: [
      { title: "Complétez votre profil — MedLearn" },
      { name: "description", content: "Finalisez votre inscription MedLearn." },
      { property: "og:title", content: "Complétez votre profil — MedLearn" },
      { property: "og:description", content: "Quelques informations pour personnaliser votre espace." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: WelcomePage,
});

const FACULTIES = [
  "Faculté de Médecine et de Pharmacie de Casablanca",
  "Faculté de Médecine et de Pharmacie de Rabat",
  "Faculté de Médecine et de Pharmacie de Fès",
  "Faculté de Médecine et de Pharmacie de Marrakech",
  "Faculté de Médecine et de Pharmacie d'Oujda",
  "Faculté de Médecine et de Pharmacie de Tanger",
  "Faculté de Médecine et de Pharmacie d'Agadir",
  "Faculté de Médecine Dentaire de Casablanca",
  "Faculté de Médecine Dentaire de Rabat",
];

const YEARS = [
  "1re année",
  "2e année",
  "3e année",
  "4e année",
  "5e année",
  "6e année",
  "7e année",
];

function WelcomePage() {
  const navigate = useNavigate();
  const [username, setUsername] = useState("");
  const [faculty, setFaculty] = useState("");
  const [year, setYear] = useState("");

  const canSubmit = username.trim() && faculty && year;

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSubmit) return;
    setAuthUser({ username: username.trim(), faculty, year });
    navigate({ to: "/" });
  };

  return (
    <main className="relative flex min-h-[calc(100vh-4rem)] items-center justify-center overflow-hidden px-5 py-24 sm:px-8">
      <div className="pointer-events-none absolute -top-40 left-1/2 size-[36rem] -translate-x-1/2 rounded-full bg-primary/10 blur-[140px]" />
      <div className="relative w-full max-w-lg">
        <div className="glass-panel rounded-3xl p-8 sm:p-10">
          <div className="flex justify-center">
            <Logo compact />
          </div>
          <h1 className="mt-6 text-center font-display text-2xl font-semibold text-foreground sm:text-3xl">
            Complétez votre profil
          </h1>
          <p className="mt-3 text-center text-sm text-muted-foreground">
            Quelques informations pour personnaliser votre espace MedLearn.
          </p>

          <form onSubmit={onSubmit} className="mt-8 space-y-6">
            <Field label="Nom d'utilisateur">
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="ex. amine.b"
                autoFocus
                required
                className="w-full rounded-2xl border border-glass-border bg-glass px-4 py-3 text-sm text-foreground outline-none backdrop-blur-md transition-colors placeholder:text-muted-foreground/60 focus:border-primary/60 focus:ring-2 focus:ring-primary/20"
              />
            </Field>

            <Field label="Faculté">
              <SearchableSelect
                value={faculty}
                onChange={setFaculty}
                options={FACULTIES}
                placeholder="Rechercher ou sélectionner une faculté"
              />
            </Field>

            <Field label="Année d'étude">
              <PlainSelect value={year} onChange={setYear} options={YEARS} placeholder="Sélectionnez votre année" />
            </Field>

            <ActionButton type="submit" size="lg" className="mt-2 w-full" disabled={!canSubmit}>
              Terminer l'inscription
            </ActionButton>
          </form>
        </div>
      </div>
    </main>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-2 block text-xs uppercase tracking-[0.14em] text-muted-foreground">
        {label}
      </span>
      {children}
    </label>
  );
}

function PlainSelect({
  value,
  onChange,
  options,
  placeholder,
}: {
  value: string;
  onChange: (v: string) => void;
  options: string[];
  placeholder: string;
}) {
  return (
    <div className="relative">
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        required
        className="w-full appearance-none rounded-2xl border border-glass-border bg-glass px-4 py-3 pr-10 text-sm text-foreground outline-none backdrop-blur-md transition-colors focus:border-primary/60 focus:ring-2 focus:ring-primary/20"
      >
        <option value="" disabled>
          {placeholder}
        </option>
        {options.map((opt) => (
          <option key={opt} value={opt} className="bg-background text-foreground">
            {opt}
          </option>
        ))}
      </select>
      <ChevronDown className="pointer-events-none absolute right-4 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
    </div>
  );
}

function SearchableSelect({
  value,
  onChange,
  options,
  placeholder,
}: {
  value: string;
  onChange: (v: string) => void;
  options: string[];
  placeholder: string;
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const wrapperRef = useRef<HTMLDivElement>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return options;
    return options.filter((o) => o.toLowerCase().includes(q));
  }, [options, query]);

  useEffect(() => {
    const onDoc = (e: MouseEvent) => {
      if (!wrapperRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, []);

  return (
    <div ref={wrapperRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className={cn(
          "flex w-full items-center justify-between gap-2 rounded-2xl border border-glass-border bg-glass px-4 py-3 text-left text-sm outline-none backdrop-blur-md transition-colors focus:border-primary/60 focus:ring-2 focus:ring-primary/20",
          value ? "text-foreground" : "text-muted-foreground/70",
        )}
        aria-haspopup="listbox"
        aria-expanded={open}
      >
        <span className="truncate">{value || placeholder}</span>
        <ChevronDown className={cn("size-4 text-muted-foreground transition-transform", open && "rotate-180")} />
      </button>

      {open && (
        <div className="absolute left-0 right-0 z-40 mt-2 overflow-hidden rounded-2xl border border-glass-border bg-background/95 p-2 shadow-[0_24px_60px_-20px_rgb(0_0_0/0.55)] backdrop-blur-xl">
          <div className="flex items-center gap-2 rounded-xl border border-glass-border bg-background/50 px-3 py-2">
            <Search className="size-4 text-muted-foreground" />
            <input
              autoFocus
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Rechercher…"
              className="w-full bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground/60"
            />
          </div>
          <ul role="listbox" className="mt-2 max-h-60 overflow-y-auto">
            {filtered.length === 0 && (
              <li className="px-3 py-2 text-sm text-muted-foreground">Aucun résultat</li>
            )}
            {filtered.map((opt) => {
              const selected = opt === value;
              return (
                <li key={opt}>
                  <button
                    type="button"
                    onClick={() => {
                      onChange(opt);
                      setOpen(false);
                      setQuery("");
                    }}
                    className={cn(
                      "flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2.5 text-left text-sm leading-snug transition-colors hover:bg-primary/10",
                      selected ? "bg-primary/10 text-primary" : "text-foreground",
                    )}
                  >
                    <span className="line-clamp-2 pr-2">{opt}</span>
                    {selected && <Check className="size-4 shrink-0" />}
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
}