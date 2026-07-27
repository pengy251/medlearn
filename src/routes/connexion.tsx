import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";

import { ActionButton } from "@/components/ActionButton";
import { Logo } from "@/components/Logo";
import { setAuthUser } from "@/lib/auth-state";

export const Route = createFileRoute("/connexion")({
  validateSearch: (search: Record<string, unknown>) => ({
    redirect: typeof search.redirect === "string" ? search.redirect : undefined,
  }),
  head: () => ({
    meta: [
      { title: "Se connecter — MedLearn" },
      { name: "description", content: "Accédez à votre espace MedLearn." },
      { property: "og:title", content: "Se connecter — MedLearn" },
      { property: "og:description", content: "Connexion à votre espace étudiant MedLearn." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: LoginPage,
});

function LoginPage() {
  const navigate = useNavigate();
  const { redirect } = Route.useSearch();

  const onGoogle = () => {
    setAuthUser({ username: "Étudiant MedLearn" });
    if (redirect) navigate({ to: redirect, replace: true });
    else navigate({ to: "/" });
  };

  return (
    <main className="relative flex min-h-[calc(100vh-4rem)] items-center justify-center overflow-hidden px-5 py-24 sm:px-8">
      <div className="pointer-events-none absolute -top-40 left-1/2 size-[36rem] -translate-x-1/2 rounded-full bg-primary/10 blur-[140px]" />
      <div className="relative w-full max-w-md">
        <div className="glass-panel rounded-3xl p-8 sm:p-10 text-center">
          <div className="flex justify-center">
            <Logo compact />
          </div>
          <h1 className="mt-7 font-display text-2xl font-semibold text-foreground sm:text-3xl">
            Bon retour sur MedLearn
          </h1>
          <p className="mt-3 text-sm text-muted-foreground">
            Connectez-vous pour retrouver vos contenus et continuer vos révisions.
          </p>

          <ActionButton
            type="button"
            size="lg"
            variant="ghost"
            className="mt-8 w-full"
            onClick={onGoogle}
          >
            <GoogleMark className="size-5" />
            Continuer avec Google
          </ActionButton>

          <p className="mt-6 text-sm text-muted-foreground">
            Vous n'avez pas encore de compte ?{" "}
            <Link to="/inscription" className="text-primary transition-opacity hover:opacity-80">
              S'inscrire
            </Link>
          </p>
        </div>

        <p className="mt-6 text-center text-sm text-muted-foreground">
          <Link to="/" className="text-primary transition-opacity hover:opacity-80">
            ← Retour à l'accueil
          </Link>
        </p>
      </div>
    </main>
  );
}

function GoogleMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path
        fill="#EA4335"
        d="M12 10.2v3.9h5.5c-.24 1.4-1.66 4.1-5.5 4.1-3.3 0-6-2.7-6-6.2S8.7 5.8 12 5.8c1.9 0 3.16.8 3.88 1.5l2.65-2.55C16.9 3.3 14.7 2.3 12 2.3 6.7 2.3 2.4 6.6 2.4 12S6.7 21.7 12 21.7c6.9 0 9.5-4.85 9.5-9.32 0-.63-.06-1.11-.14-1.58H12z"
      />
    </svg>
  );
}