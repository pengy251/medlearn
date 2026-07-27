import { Link, createFileRoute } from "@tanstack/react-router";

import { PageHeader, Card, MockNotice, Badge } from "@/components/admin/AdminUI";
import { AddEbookButton } from "@/components/admin/AddForms";
import { EBOOKS } from "@/lib/ebooks";
import { adminContent, useContentSubscribe } from "@/lib/admin-content";
import { ItemMenu } from "@/components/admin/ItemMenu";
import { filterVisible } from "@/lib/admin-lifecycle";

export const Route = createFileRoute("/admin/ebooks")({
  component: EbooksAdmin,
});

function EbooksAdmin() {
  const custom = useContentSubscribe(() => filterVisible("ebook", adminContent.ebooks.list()));

  return (
    <div className="min-w-0">
      <div className="mb-3 text-xs text-muted-foreground">
        <Link to="/admin/contenu" className="hover:text-primary">Contenu</Link>
        <span className="mx-1">/</span>
        <span>E-books</span>
      </div>
      <PageHeader
        title="E-books"
        subtitle="Publiez et gérez la bibliothèque MedLearn."
        actions={<AddEbookButton />}
      />
      <MockNotice />
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {filterVisible("ebook", EBOOKS).map((e) => (
          <Card key={e.id}>
            <div className="flex items-center justify-between">
              <p className="font-medium">{e.title}</p>
              <Badge tone="info">{e.category}</Badge>
            </div>
            <p className="mt-1 text-xs text-muted-foreground">{e.pages} pages</p>
            <div className="mt-3 flex justify-end">
              <ItemMenu
                target={{ type: "ebook", id: e.id, title: e.title, source: "mock", path: "E-books" }}
                previewTo={`/ebooks/${e.id}`}
              />
            </div>
          </Card>
        ))}
        {custom.map((e) => (
          <Card key={e.id}>
            <div className="flex items-center justify-between">
              <p className="font-medium">{e.title}</p>
              <Badge tone={e.status === "published" ? "success" : "warn"}>{e.status}</Badge>
            </div>
            <p className="mt-1 text-xs text-muted-foreground">{e.category} · {e.pages} pages · {e.pdfName}</p>
            <div className="mt-3 flex justify-end">
              <ItemMenu
                target={{ type: "ebook", id: e.id, title: e.title, source: "local", path: "E-books" }}
                removeLocal={() => adminContent.ebooks.remove(e.id)}
              />
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}