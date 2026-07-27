import { Link, createFileRoute } from "@tanstack/react-router";
import { BookOpen, GraduationCap, Layers } from "lucide-react";
import type { ReactNode } from "react";

export const Route = createFileRoute("/achats")({
  head: () => ({
    meta: [
      { title: "Mes achats — MedLearn" },
      { name: "description", content: "Retrouvez vos semestres, e-books et formations MedLearn activés." },
      { property: "og:title", content: "Mes achats — MedLearn" },
      { property: "og:description", content: "Vos semestres, e-books et formations MedLearn activés." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: PurchasesPage,
});

// Temporary local development mock — replace with Supabase.
const SEMESTER_PURCHASES = [
  { id: "s5", title: "Semestre 5", plan: "Accès complet", status: "Actif", activatedAt: "14 octobre 2025" },
  { id: "s6", title: "Semestre 6", plan: "QCM uniquement", status: "Actif", activatedAt: "2 novembre 2025" },
];

const EBOOK_PURCHASES = [
  { id: "cardiologie-clinique", title: "Cardiologie Clinique", status: "Actif", activatedAt: "20 octobre 2025" },
];

const FORMATION_PURCHASES = [
  { id: "anatomie-complete", title: "Anatomie complète", status: "Actif", activatedAt: "5 novembre 2025" },
];

function Badge({ children, tone = "neutral" }: { children: ReactNode; tone?: "neutral" | "success" }) {
  return (
    <span
      className={
        tone === "success"
          ? "inline-flex rounded-full border border-primary/40 bg-primary/10 px-2.5 py-0.5 text-[0.7rem] font-medium text-primary"
          : "inline-flex rounded-full border border-glass-border bg-glass px-2.5 py-0.5 text-[0.7rem] font-medium text-muted-foreground"
      }
    >
      {children}
    </span>
  );
}

function Group({ title, icon: Icon, children }: { title: string; icon: typeof Layers; children: ReactNode }) {
  return (
    <section className="mt-8">
      <h2 className="flex items-center gap-2 text-base font-semibold">
        <Icon className="size-4 text-primary" /> {title}
      </h2>
      <div className="mt-3 grid gap-3 sm:grid-cols-2">{children}</div>
    </section>
  );
}

function Row({
  title,
  plan,
  status,
  activatedAt,
  action,
}: {
  title: string;
  plan?: string;
  status: string;
  activatedAt: string;
  action: ReactNode;
}) {
  return (
    <article className="rounded-2xl border border-glass-border bg-glass p-5 backdrop-blur-md">
      <div className="flex items-start justify-between gap-3">
        <p className="font-medium">{title}</p>
        <Badge tone="success">{status}</Badge>
      </div>
      {plan && <p className="mt-2"><Badge>{plan}</Badge></p>}
      <p className="mt-2 text-xs text-muted-foreground">Activé le {activatedAt}</p>
      <div className="mt-4">{action}</div>
    </article>
  );
}

const linkCls =
  "inline-flex items-center gap-2 rounded-full bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition hover:-translate-y-0.5 hover:shadow-lg";

function PurchasesPage() {
  return (
    <main className="w-full px-5 pb-20 pt-28 sm:px-8 sm:pt-32">
      <div className="mx-auto w-full max-w-5xl">
        <h1 className="text-2xl font-semibold sm:text-3xl">Mes achats</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Tous les contenus activés sur votre compte MedLearn.
        </p>

        <Group title="Semestres" icon={Layers}>
          {SEMESTER_PURCHASES.map((s) => (
            <Row
              key={s.id}
              title={s.title}
              plan={s.plan}
              status={s.status}
              activatedAt={s.activatedAt}
              action={
                <Link to="/semestres/$semesterId" params={{ semesterId: s.id }} className={linkCls}>
                  Ouvrir le contenu
                </Link>
              }
            />
          ))}
        </Group>

        <Group title="E-books" icon={BookOpen}>
          {EBOOK_PURCHASES.map((e) => (
            <Row
              key={e.id}
              title={e.title}
              status={e.status}
              activatedAt={e.activatedAt}
              action={
                <Link to="/ebooks/$ebookId" params={{ ebookId: e.id }} className={linkCls}>
                  Ouvrir le contenu
                </Link>
              }
            />
          ))}
        </Group>

        <Group title="Formations" icon={GraduationCap}>
          {FORMATION_PURCHASES.map((f) => (
            <Row
              key={f.id}
              title={f.title}
              status={f.status}
              activatedAt={f.activatedAt}
              action={
                <Link to="/formations/$formationId" params={{ formationId: f.id }} className={linkCls}>
                  Ouvrir le contenu
                </Link>
              }
            />
          ))}
        </Group>
      </div>
    </main>
  );
}
