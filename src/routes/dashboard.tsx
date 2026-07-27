import { Outlet, createFileRoute } from "@tanstack/react-router";

import { DashboardSidebar } from "@/components/dashboard/DashboardSidebar";

export const Route = createFileRoute("/dashboard")({
  head: () => ({
    meta: [
      { title: "Mon tableau de bord — MedLearn" },
      { name: "description", content: "Reprenez votre apprentissage médical là où vous vous êtes arrêté." },
      { property: "og:title", content: "Mon tableau de bord — MedLearn" },
      { property: "og:description", content: "Continuez vos cours, suivez votre progression et accédez à vos contenus." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: DashboardLayout,
});

function DashboardLayout() {
  return (
    <main className="relative px-5 pb-16 pt-20 sm:px-8 sm:pt-24">
      <div className="mx-auto flex w-full max-w-7xl gap-8">
        <DashboardSidebar />
        <div className="min-w-0 flex-1">
          <Outlet />
        </div>
      </div>
    </main>
  );
}