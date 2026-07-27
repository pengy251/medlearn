import { createFileRoute } from "@tanstack/react-router";
import { ShieldCheck, Mail, Clock, CircleCheck } from "lucide-react";

import { PageHeader, Card, MockNotice, Badge } from "@/components/admin/AdminUI";
import { useAdminProfile } from "@/lib/admin-profile";

export const Route = createFileRoute("/admin/profil")({
  head: () => ({
    meta: [
      { title: "Profil administrateur — MedLearn" },
      { name: "description", content: "Profil et rôle du compte administrateur MedLearn." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AdminProfilePage,
});

function Row({ icon: Icon, label, value }: { icon: typeof Mail; label: string; value: string }) {
  return (
    <div className="flex items-start gap-3 rounded-xl border border-glass-border bg-glass px-4 py-3">
      <Icon className="mt-0.5 size-4 text-primary" strokeWidth={1.75} />
      <div className="min-w-0">
        <p className="text-xs uppercase tracking-[0.14em] text-muted-foreground">{label}</p>
        <p className="mt-0.5 truncate text-sm text-foreground">{value}</p>
      </div>
    </div>
  );
}

function AdminProfilePage() {
  const { profile } = useAdminProfile();

  return (
    <div className="min-w-0">
      <PageHeader title="Mon profil" subtitle="Compte administrateur MedLearn." />
      <MockNotice />

      <Card className="mb-4">
        <div className="flex flex-wrap items-center gap-4">
          <img
            src={profile.avatarUrl}
            alt="Avatar administrateur"
            className="size-16 rounded-full border border-primary/30 object-cover"
          />
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-lg font-semibold tracking-tight">{profile.displayName}</h2>
              <Badge tone="success">Admin</Badge>
            </div>
            <p className="mt-1 text-sm text-muted-foreground">
              Rôle frontend temporaire : {profile.role}
            </p>
          </div>
        </div>
      </Card>

      <div className="grid gap-3 sm:grid-cols-2">
        <Row icon={Mail} label="E-mail administrateur" value={profile.email} />
        <Row icon={ShieldCheck} label="Rôle" value={profile.role} />
        <Row icon={CircleCheck} label="Statut du compte" value={profile.status} />
        <Row icon={Clock} label="Dernière connexion" value={profile.lastLogin} />
      </div>
    </div>
  );
}
