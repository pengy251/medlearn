import { Link, createFileRoute } from "@tanstack/react-router";
import { Layers, Library, GraduationCap } from "lucide-react";

import { PageHeader, Card, MockNotice } from "@/components/admin/AdminUI";

export const Route = createFileRoute("/admin/contenu/")({
  component: ContentRoot,
});

function ContentRoot() {
  const items = [
    { to: "/admin/contenu/semestres", label: "Semestres", icon: Layers, desc: "S1 à S10, modules, sous-modules, cours." },
    { to: "/admin/contenu/ebooks", label: "E-books", icon: Library, desc: "Bibliothèque MedLearn — PDF verrouillés par défaut." },
    { to: "/admin/contenu/formations", label: "Formations", icon: GraduationCap, desc: "Vidéos et PDFs regroupés en chapitres." },
  ] as const;
  return (
    <div className="min-w-0">
      <PageHeader title="Explorateur de contenu" subtitle="Naviguez comme dans une arborescence de dossiers." />
      <MockNotice />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((it) => {
          const Icon = it.icon;
          return (
            <Link key={it.to} to={it.to} className="block">
              <Card className="transition hover:border-primary/50">
                <Icon className="size-6 text-primary" />
                <p className="mt-3 text-lg font-semibold">{it.label}</p>
                <p className="mt-1 text-sm text-muted-foreground">{it.desc}</p>
              </Card>
            </Link>
          );
        })}
      </div>
    </div>
  );
}