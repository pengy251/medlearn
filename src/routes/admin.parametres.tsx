import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";

import { PageHeader, Card, MockNotice, Field, inputCls } from "@/components/admin/AdminUI";
import { BtnDanger, BtnGhost, Modal } from "@/components/admin/Modal";
import { setAdminMock } from "@/lib/admin-auth";
import { resetAllLocalContent } from "@/lib/admin-content";
import { resetLifecycle } from "@/lib/admin-lifecycle";

export const Route = createFileRoute("/admin/parametres")({
  head: () => ({
    meta: [
      { title: "Paramètres admin — MedLearn" },
      {
        name: "description",
        content: "Configuration de l'espace d'administration MedLearn.",
      },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: SettingsPage,
});

const RESET_WORD = "RÉINITIALISER";

function SettingsPage() {
  const navigate = useNavigate();
  const [leaveOpen, setLeaveOpen] = useState(false);
  const [resetOpen, setResetOpen] = useState(false);
  const [typed, setTyped] = useState("");

  const closeReset = () => {
    setResetOpen(false);
    setTyped("");
  };

  return (
    <div className="min-w-0">
      <PageHeader title="Paramètres" subtitle="Configuration de l'espace d'administration." />
      <MockNotice />
      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <h2 className="text-sm font-medium">Rôle</h2>
          <p className="mt-1 text-xs text-muted-foreground">
            Le rôle admin sera géré côté serveur ultérieurement. Quitter le mode admin vous renvoie
            vers l'espace étudiant.
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <BtnDanger onClick={() => setLeaveOpen(true)}>Désactiver le mode admin</BtnDanger>
          </div>
        </Card>
        <Card>
          <h2 className="text-sm font-medium">Données de démonstration</h2>
          <p className="mt-1 text-xs text-muted-foreground">
            Réinitialise tout le contenu créé localement ainsi que les archives et suppressions
            enregistrées. Action de développement uniquement, irréversible.
          </p>
          <div className="mt-4">
            <BtnDanger onClick={() => setResetOpen(true)}>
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

      <Modal
        open={leaveOpen}
        onClose={() => setLeaveOpen(false)}
        title="Désactiver le mode admin ?"
        size="sm"
        footer={
          <>
            <BtnGhost onClick={() => setLeaveOpen(false)}>Annuler</BtnGhost>
            <BtnDanger
              onClick={() => {
                setAdminMock(false);
                setLeaveOpen(false);
                toast.success("Mode admin désactivé");
                navigate({ to: "/dashboard", replace: true });
              }}
            >
              Désactiver
            </BtnDanger>
          </>
        }
      >
        <p className="text-sm text-muted-foreground">
          Vous perdrez immédiatement l'accès à l'espace d'administration et serez redirigé vers
          l'espace étudiant.
        </p>
      </Modal>

      <Modal
        open={resetOpen}
        onClose={closeReset}
        title="Réinitialiser les données de démonstration ?"
        size="sm"
        footer={
          <>
            <BtnGhost onClick={closeReset}>Annuler</BtnGhost>
            <BtnDanger
              disabled={typed.trim().toUpperCase() !== RESET_WORD}
              onClick={() => {
                // Temporary local development persistence — replace with Supabase.
                resetAllLocalContent();
                resetLifecycle();
                closeReset();
                toast.success("Données de démonstration réinitialisées");
              }}
            >
              Réinitialiser définitivement
            </BtnDanger>
          </>
        }
      >
        <p className="text-sm text-muted-foreground">
          Tout le contenu créé localement (semestres, modules, cours, QCM, examens), les archives et
          les suppressions enregistrées seront perdus. Cette action est irréversible.
        </p>
        <label className="mt-4 block text-xs text-muted-foreground">
          Tapez <span className="font-semibold text-foreground">{RESET_WORD}</span> pour confirmer
          <input
            className={`${inputCls} mt-2`}
            value={typed}
            onChange={(e) => setTyped(e.target.value)}
            placeholder={RESET_WORD}
            autoComplete="off"
          />
        </label>
      </Modal>
    </div>
  );
}
