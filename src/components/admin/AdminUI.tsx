import { type ReactNode } from "react";
import { cn } from "@/lib/utils";
import type { AccessState, SemesterPlan } from "@/lib/admin-data";

export function PageHeader({ title, subtitle, actions }: { title: string; subtitle?: string; actions?: ReactNode }) {
  return (
    <header className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">{title}</h1>
        {subtitle && <p className="mt-1 text-sm text-muted-foreground">{subtitle}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </header>
  );
}

export function Card({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={cn("rounded-2xl border border-glass-border bg-glass p-5 backdrop-blur-md", className)}>{children}</div>
  );
}

export function StatCard({ label, value, hint }: { label: string; value: string | number; hint?: string }) {
  return (
    <Card>
      <p className="text-xs uppercase tracking-[0.14em] text-muted-foreground">{label}</p>
      <p className="mt-2 text-2xl font-semibold">{value}</p>
      {hint && <p className="mt-1 text-xs text-muted-foreground">{hint}</p>}
    </Card>
  );
}

export function Badge({ children, tone = "neutral" }: { children: ReactNode; tone?: "neutral" | "success" | "warn" | "danger" | "info" }) {
  const styles: Record<string, string> = {
    neutral: "border-glass-border bg-glass text-muted-foreground",
    success: "border-primary/40 bg-primary/10 text-primary",
    warn: "border-amber-500/40 bg-amber-500/10 text-amber-500",
    danger: "border-destructive/40 bg-destructive/10 text-destructive",
    info: "border-primary/30 bg-primary/5 text-primary",
  };
  return (
    <span className={cn("inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[0.7rem] font-medium", styles[tone])}>
      {children}
    </span>
  );
}

export function PlanBadge({ plan }: { plan: SemesterPlan }) {
  if (plan === "full") return <Badge tone="success">Accès complet</Badge>;
  if (plan === "qcm_only") return <Badge tone="info">QCM uniquement</Badge>;
  return <Badge tone="neutral">Aucun accès</Badge>;
}

export function StateBadge({ state }: { state: AccessState }) {
  return state === "unlocked" ? <Badge tone="success">Actif</Badge> : <Badge tone="neutral">Non activé</Badge>;
}

export function StatusPill({ status }: { status: string }) {
  const tone = status === "Actif" ? "success" : status === "Suspendu" ? "danger" : "warn";
  return <Badge tone={tone as "success" | "danger" | "warn"}>{status}</Badge>;
}

export function Field({ label, children, hint }: { label: string; children: ReactNode; hint?: string }) {
  return (
    <label className="flex flex-col gap-1.5 text-sm">
      <span className="text-xs font-medium uppercase tracking-[0.12em] text-muted-foreground">{label}</span>
      {children}
      {hint && <span className="text-xs text-muted-foreground">{hint}</span>}
    </label>
  );
}

export const inputCls =
  "w-full rounded-lg border border-glass-border bg-glass px-3 py-2 text-sm outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/30";

export function EmptyState({ title, hint }: { title: string; hint?: string }) {
  return (
    <div className="rounded-2xl border border-dashed border-glass-border bg-glass/40 p-8 text-center text-sm text-muted-foreground">
      <p className="font-medium text-foreground">{title}</p>
      {hint && <p className="mt-1">{hint}</p>}
    </div>
  );
}

export function MockNotice() {
  return (
    <p className="mb-4 rounded-xl border border-glass-border bg-glass px-3 py-2 text-xs text-muted-foreground">
      Données de démonstration — non connectées au backend.
    </p>
  );
}