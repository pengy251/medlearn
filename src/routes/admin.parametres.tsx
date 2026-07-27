import { createFileRoute } from "@tanstack/react-router";

import { PageHeader, Card, MockNotice, Field, inputCls } from "@/components/admin/AdminUI";
import { BtnDanger } from "@/components/admin/Modal";
import { setAdminMock } from "@/lib/admin-auth";
import { resetAllLocalContent } from "@/lib/admin-content";
import { resetLifecycle } from "@/lib/admin-lifecycle";
import { toast } from "sonner";

export const Route = createFileRoute("/admin/parametres")({
  component: SettingsPage,
});

function SettingsPage() {
  return (
    <div className="min-w-0">
      <PageHeader title="Paramètres" subtitle="Configuration de l'espace d'administration." />
      <MockNotice />
      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <h2 className="text-sm font-medium">Rôle</h2>
          <p className="mt-1 text-xs text-muted-foreground">Le rôle admin sera géré côté serveur ultérieurement.</p>
          <div className="mt-4 flex flex-wrap gap-2">
            <BtnDanger onClick={() => setAdminMock(false)}>Désactiver le mode admin</BtnDanger>
          </div>
        </Card>
        <Card>
          <h2 className="text-sm font-medium">Données de démonstration</h2>
          <p className="mt-1 text-xs text-muted-foreground">
            Réinitialise tout le contenu créé localement ainsi que les archives et suppressions
            enregistrées. Action de développement uniquement.
          </p>
          <div className="mt-4">
            <BtnDanger
              onClick={() => {
                resetAllLocalContent();
                resetLifecycle();
                toast.success("Données de démonstration réinitialisées");
              }}
            >
              Réinitialiser les données de démonstration
            </BtnDanger>
          </div>
        </Card>
        <Card>
          <h2 className="text-sm font-medium">Notifications</h2>
          <div className="mt-3 grid gap-3">
            <Field label="Email de contact">
              <input className={inputCls} defaultValue="admin@medlearn.ma" />
            </Field>
          </div>
        </Card>
      </div>
    </div>
  );
}