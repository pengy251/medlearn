import { createFileRoute } from "@tanstack/react-router";

import { PageHeader, Card, MockNotice } from "@/components/admin/AdminUI";

export const Route = createFileRoute("/admin/medias")({
  component: MediasPage,
});

function MediasPage() {
  return (
    <div className="min-w-0">
      <PageHeader title="Médias" subtitle="Bibliothèque des images, couvertures et miniatures." />
      <MockNotice />
      <Card>
        <p className="text-sm text-muted-foreground">
          Le stockage réel des médias sera branché ultérieurement. Cette section accueillera les uploads centralisés (couvertures d'e-books, miniatures vidéo, images de questions QCM, etc.).
        </p>
      </Card>
    </div>
  );
}