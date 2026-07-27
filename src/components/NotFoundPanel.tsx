import { Link } from "@tanstack/react-router";
import { FileQuestion } from "lucide-react";

/**
 * Shared "content introuvable" panel for every dynamic student/admin route.
 * Never show an empty page or the previous route's content instead.
 */
export function NotFoundPanel({
  typeLabel,
  parentLabel,
  parentTo,
  parentParams,
  detail,
}: {
  typeLabel: string;
  parentLabel: string;
  parentTo: string;
  parentParams?: Record<string, string>;
  detail?: string;
}) {
  return (
    <main className="mx-auto flex min-h-[70vh] w-full max-w-2xl flex-col items-center justify-center px-5 py-32 text-center sm:px-8">
      <span className="inline-flex size-12 items-center justify-center rounded-full border border-glass-border bg-card text-muted-foreground">
        <FileQuestion className="size-5" aria-hidden />
      </span>
      <h1 className="mt-6 text-2xl font-semibold text-foreground sm:text-3xl">
        Contenu introuvable
      </h1>
      <p className="mt-3 text-sm text-muted-foreground">
        Type de contenu : <span className="text-foreground">{typeLabel}</span>
      </p>
      <p className="mx-auto mt-3 max-w-md text-sm text-muted-foreground">
        {detail ??
          "Ce contenu n'existe plus, n'a pas encore été publié ou l'adresse est incorrecte."}
      </p>
      <div className="mt-8">
        <Link
          {...({ to: parentTo, params: parentParams } as unknown as Record<string, unknown>)}
          className="inline-flex items-center rounded-full border border-glass-border bg-card px-5 py-2.5 text-sm text-foreground transition-colors hover:border-primary/50 hover:text-primary"
        >
          {parentLabel}
        </Link>
      </div>
    </main>
  );
}
