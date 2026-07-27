import { ActionLink } from "@/components/ActionButton";

/** Page temporaire pour les sections à construire plus tard. */
export function PlaceholderPage({ title, description }: { title: string; description: string }) {
  return (
    <main className="mx-auto flex min-h-[70vh] w-full max-w-3xl flex-col justify-center px-5 py-32 text-center sm:px-8">
      <span className="glass-panel mx-auto rounded-full px-4 py-1.5 text-xs text-muted-foreground">
        Bientôt disponible
      </span>
      <h1 className="mt-7 text-3xl font-semibold text-foreground sm:text-4xl">{title}</h1>
      <p className="mx-auto mt-5 max-w-lg text-sm text-muted-foreground sm:text-base">
        {description}
      </p>
      <div className="mt-9 flex justify-center">
        <ActionLink to="/" variant="ghost">
          Retour à l'accueil
        </ActionLink>
      </div>
    </main>
  );
}
