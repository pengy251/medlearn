import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";

import { Card, Badge } from "./AdminUI";
import type { ContentStatus } from "@/lib/admin-content";

/** Clickable content card used for BOTH seeded mock items and locally created items. */
export function ContentCard({
  to,
  params,
  title,
  subtitle,
  status,
  source,
  actions,
}: {
  to: string;
  params: Record<string, string>;
  title: string;
  subtitle?: string;
  status?: ContentStatus;
  source?: "mock" | "local";
  actions?: ReactNode;
}) {
  return (
    <Card className="transition focus-within:border-primary hover:border-primary/60">
      <Link
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        to={to as any}
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        params={params as any}
        className="block cursor-pointer rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-primary"
      >
        <div className="flex items-start justify-between gap-3">
          <p className="font-medium">{title}</p>
          {status && (
            <Badge tone={status === "published" ? "success" : "warn"}>
              {status === "published" ? "Publié" : status === "hidden" ? "Masqué" : "Brouillon"}
            </Badge>
          )}
          {!status && source === "mock" && <Badge tone="info">Placeholder</Badge>}
        </div>
        {subtitle && <p className="mt-1 text-xs text-muted-foreground">{subtitle}</p>}
      </Link>
      {actions}
    </Card>
  );
}

/** Explicit "not found" screen with a way back to the parent level. */
export function NotFoundPanel({
  title = "Contenu introuvable",
  message = "Cet élément n'existe pas ou a été supprimé.",
  backTo,
  backParams,
  backLabel,
}: {
  title?: string;
  message?: string;
  backTo: string;
  backParams?: Record<string, string>;
  backLabel: string;
}) {
  return (
    <div className="min-w-0">
      <Card className="mx-auto max-w-lg text-center">
        <h1 className="text-xl font-semibold">{title}</h1>
        <p className="mt-2 text-sm text-muted-foreground">{message}</p>
        <Link
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          to={backTo as any}
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          params={backParams as any}
          className="mt-5 inline-flex rounded-full bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:opacity-90"
        >
          {backLabel}
        </Link>
      </Card>
    </div>
  );
}
