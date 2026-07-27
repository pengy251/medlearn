import { Outlet, createFileRoute, useNavigate, useRouterState } from "@tanstack/react-router";
import { useEffect } from "react";
import { toast } from "sonner";

import { AdminSidebar } from "@/components/admin/AdminSidebar";
import { useAdminMock } from "@/lib/admin-auth";
import { useAuthUser } from "@/lib/auth-state";
import { BtnPrimary, BtnGhost } from "@/components/admin/Modal";

export const Route = createFileRoute("/admin")({
  head: () => ({
    meta: [
      { title: "Administration — MedLearn" },
      { name: "description", content: "Espace d'administration MedLearn : utilisateurs, accès et contenus." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AdminLayout,
});

function AdminLayout() {
  const { user, ready: authReady } = useAuthUser();
  const { isAdmin, ready, setAdmin } = useAdminMock();
  const navigate = useNavigate();

  useEffect(() => {
    if (!authReady) return;
    if (!user) navigate({ to: "/connexion", replace: true });
  }, [authReady, user, navigate]);

  if (!authReady || !ready) return null;
  if (!user) return null;

  if (!isAdmin) {
    return (
      <main className="min-h-[70vh] px-5 pb-16 pt-24 sm:px-8">
        <div className="mx-auto max-w-lg rounded-2xl border border-glass-border bg-glass p-8 text-center backdrop-blur-md">
          <p className="text-xs font-medium uppercase tracking-[0.16em] text-primary">Accès restreint</p>
          <h1 className="mt-3 text-2xl font-semibold">Accès non autorisé</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Cet espace est réservé aux administrateurs MedLearn. Si vous pensez qu'il s'agit d'une erreur, contactez l'équipe.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-2">
            <BtnGhost onClick={() => navigate({ to: "/" })}>Retour à l'accueil</BtnGhost>
            <BtnPrimary onClick={() => setAdmin(true)}>Activer le mode admin (démo)</BtnPrimary>
          </div>
          <p className="mt-4 text-[0.7rem] text-muted-foreground">
            Le rôle admin sera géré côté serveur ultérieurement. Cette bascule est une simulation locale.
          </p>
        </div>
      </main>
    );
  }

  return (
    <main className="relative px-5 pb-16 pt-20 sm:px-8 sm:pt-24">
      <div className="mx-auto flex w-full max-w-[1400px] gap-8">
        <AdminSidebar />
        <div className="min-w-0 flex-1">
          <Outlet />
        </div>
      </div>
    </main>
  );
}