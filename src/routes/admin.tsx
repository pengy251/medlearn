import { Outlet, createFileRoute, useNavigate, useRouterState } from "@tanstack/react-router";
import { useEffect } from "react";
import { toast } from "sonner";

import { AdminHeader } from "@/components/admin/AdminHeader";
import { AdminSidebar } from "@/components/admin/AdminSidebar";

import { useAdminMock } from "@/lib/admin-auth";
import { useAuthUser } from "@/lib/auth-state";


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
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  useEffect(() => {
    if (!authReady || !ready) return;
    if (!user) {
      // Preserve the intended destination so it can be restored after sign-in.
      navigate({ to: "/connexion", search: { redirect: pathname }, replace: true });
      return;
    }
    if (!isAdmin) {
      toast.error("Accès administrateur requis", {
        description: "Cet espace est réservé aux administrateurs MedLearn.",
        action: {
          label: "Activer le mode admin (démo)",
          onClick: () => {
            setAdmin(true);
            navigate({ to: "/admin", replace: true });
          },
        },
      });
      navigate({ to: "/dashboard", replace: true });
    }
  }, [authReady, ready, user, isAdmin, navigate, pathname, setAdmin]);

  if (!authReady || !ready || !user || !isAdmin) {
    // Never render an empty protected page while the redirect resolves.
    return (
      <main className="flex min-h-[70vh] items-center justify-center px-5 pb-16 pt-24 sm:px-8">
        <div className="flex flex-col items-center gap-3 text-center">
          <span className="size-6 animate-spin rounded-full border-2 border-primary/30 border-t-primary" aria-hidden />
          <p className="text-sm text-muted-foreground">Vérification de l'accès administrateur…</p>
        </div>
      </main>
    );
  }


  return (
    <>
      <AdminHeader />
      <main className="relative px-5 pb-16 pt-20 sm:px-8 sm:pt-24">
        <div className="mx-auto flex w-full max-w-[1400px] gap-8">
          <AdminSidebar />
          <div className="min-w-0 flex-1">
            <Outlet />
          </div>
        </div>
      </main>
    </>
  );
}
