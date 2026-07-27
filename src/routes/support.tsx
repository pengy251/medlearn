import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { z } from "zod";

export const Route = createFileRoute("/support")({
  head: () => ({
    meta: [
      { title: "Support — MedLearn" },
      { name: "description", content: "Contactez l'équipe MedLearn." },
      { property: "og:title", content: "Support — MedLearn" },
      { property: "og:description", content: "Contactez l'équipe MedLearn." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: SupportPage,
});

const supportSchema = z.object({
  name: z.string().trim().min(1, "Le nom complet est requis.").max(100),
  email: z
    .string()
    .trim()
    .min(1, "L'email est requis.")
    .email("Adresse email invalide.")
    .max(255),
  subject: z.string().trim().min(1, "Le sujet est requis.").max(150),
  message: z
    .string()
    .trim()
    .min(1, "Le message est requis.")
    .max(2000, "Le message doit faire moins de 2000 caractères."),
});

type SupportForm = z.infer<typeof supportSchema>;
type Errors = Partial<Record<keyof SupportForm, string>>;

const EMPTY: SupportForm = { name: "", email: "", subject: "", message: "" };

/**
 * Temporary local development persistence — replace with Supabase.
 * Single submit boundary: swap this body for a server function / email service.
 */
async function submitSupportRequest(data: SupportForm) {
  await new Promise((r) => setTimeout(r, 700));
  if (typeof window !== "undefined") {
    const KEY = "medlearn:support-messages";
    let list: unknown[] = [];
    try {
      list = JSON.parse(window.localStorage.getItem(KEY) ?? "[]");
    } catch {}
    list.push({ ...data, createdAt: new Date().toISOString() });
    window.localStorage.setItem(KEY, JSON.stringify(list));
  }
}

const fieldClass =
  "w-full rounded-xl border border-glass-border bg-card px-4 py-2.5 text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground focus:border-primary/60 focus-visible:ring-2 focus-visible:ring-ring";

function SupportPage() {
  const [values, setValues] = useState<SupportForm>(EMPTY);
  const [errors, setErrors] = useState<Errors>({});
  const [submitting, setSubmitting] = useState(false);

  const set = (key: keyof SupportForm) => (value: string) =>
    setValues((prev) => ({ ...prev, [key]: value }));

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (submitting) return;

    const parsed = supportSchema.safeParse(values);
    if (!parsed.success) {
      const next: Errors = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0] as keyof SupportForm;
        if (!next[key]) next[key] = issue.message;
      }
      setErrors(next);
      return;
    }

    setErrors({});
    setSubmitting(true);
    try {
      await submitSupportRequest(parsed.data);
      setValues(EMPTY);
      toast.success("Message envoyé", {
        description: "Notre équipe vous répond dans les plus brefs délais.",
      });
    } catch {
      toast.error("Envoi impossible", {
        description: "Veuillez réessayer dans quelques instants.",
      });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="mx-auto w-full max-w-3xl px-5 pb-24 pt-28 sm:px-8 sm:pt-32">
      <header className="max-w-2xl">
        <span className="glass-panel inline-block rounded-full px-4 py-1.5 text-xs text-muted-foreground">
          Support
        </span>
        <h1 className="mt-4 text-3xl font-semibold text-foreground sm:text-4xl">
          Contactez l'équipe MedLearn
        </h1>
        <p className="mt-3 text-sm text-muted-foreground sm:text-base">
          Une question, un bug ou une suggestion ? Écrivez-nous, nous répondons rapidement.
        </p>
      </header>

      <form
        onSubmit={onSubmit}
        noValidate
        className="mt-8 rounded-2xl border border-glass-border bg-card p-6 sm:p-8"
      >
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <Field label="Nom complet" error={errors.name} htmlFor="support-name">
            <input
              id="support-name"
              value={values.name}
              onChange={(e) => set("name")(e.target.value)}
              maxLength={100}
              placeholder="Votre nom"
              className={fieldClass}
            />
          </Field>
          <Field label="Email" error={errors.email} htmlFor="support-email">
            <input
              id="support-email"
              type="email"
              value={values.email}
              onChange={(e) => set("email")(e.target.value)}
              maxLength={255}
              placeholder="vous@exemple.com"
              className={fieldClass}
            />
          </Field>
        </div>

        <div className="mt-5">
          <Field label="Sujet" error={errors.subject} htmlFor="support-subject">
            <input
              id="support-subject"
              value={values.subject}
              onChange={(e) => set("subject")(e.target.value)}
              maxLength={150}
              placeholder="Objet de votre demande"
              className={fieldClass}
            />
          </Field>
        </div>

        <div className="mt-5">
          <Field label="Message" error={errors.message} htmlFor="support-message">
            <textarea
              id="support-message"
              value={values.message}
              onChange={(e) => set("message")(e.target.value)}
              maxLength={2000}
              rows={6}
              placeholder="Décrivez votre demande…"
              className={`${fieldClass} resize-y`}
            />
          </Field>
        </div>

        <div className="mt-7 flex justify-end">
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center justify-center rounded-full border border-primary/40 bg-primary/10 px-6 py-2.5 text-sm font-medium text-primary transition-colors hover:bg-primary/20 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {submitting ? "Envoi en cours…" : "Envoyer le message"}
          </button>
        </div>
      </form>
    </main>
  );
}

function Field({
  label,
  htmlFor,
  error,
  children,
}: {
  label: string;
  htmlFor: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-w-0 flex-col gap-1.5">
      <label htmlFor={htmlFor} className="text-xs font-medium text-muted-foreground">
        {label}
      </label>
      {children}
      {error ? <p className="text-[11px] text-destructive">{error}</p> : null}
    </div>
  );
}
