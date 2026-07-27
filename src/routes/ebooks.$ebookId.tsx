import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { lazy, Suspense, useEffect, useState } from "react";

import { getEbookById } from "@/lib/ebooks";

const PdfViewer = lazy(() =>
  import("@/components/course/PdfViewer").then((m) => ({ default: m.PdfViewer })),
);

export const Route = createFileRoute("/ebooks/$ebookId")({
  head: ({ params }) => {
    const book = getEbookById(params.ebookId);
    const title = book ? `${book.title} — E-book — MedLearn` : "E-book — MedLearn";
    return {
      meta: [
        { title },
        {
          name: "description",
          content: book?.description ?? "Lecteur d'e-book MedLearn.",
        },
        { property: "og:title", content: title },
        {
          property: "og:description",
          content: book?.description ?? "Lecteur d'e-book MedLearn.",
        },
      ],
    };
  },
  loader: ({ params }) => {
    const book = getEbookById(params.ebookId);
    if (!book) throw notFound();
    return { book };
  },
  component: EbookReaderRoute,
});

function EbookReaderRoute() {
  const { book } = Route.useLoaderData();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  return (
    <main className="relative w-full px-4 pb-16 pt-28 sm:px-6 sm:pt-32 lg:px-8">
      <div className="mx-auto w-full max-w-6xl">
        <nav aria-label="Fil d'Ariane" className="text-xs text-muted-foreground">
          <ol className="flex flex-wrap items-center gap-1.5">
            <li>
              <Link to="/ebooks" className="transition-colors hover:text-primary">
                E-books
              </Link>
            </li>
            <li aria-hidden>›</li>
            <li className="text-foreground">{book.title}</li>
          </ol>
        </nav>

        <header className="mt-6 max-w-3xl">
          <span className="glass-panel inline-block rounded-full px-4 py-1.5 text-xs text-muted-foreground">
            {book.category}
          </span>
          <h1 className="mt-4 text-3xl font-semibold text-foreground sm:text-4xl">
            {book.title}
          </h1>
          {book.description && (
            <p className="mt-3 text-sm text-muted-foreground sm:text-base">
              {book.description}
            </p>
          )}
        </header>

        <section className="mt-8">
          {mounted ? (
            <Suspense
              fallback={
                <div className="flex items-center justify-center rounded-2xl border border-glass-border bg-card/60 py-24 text-sm text-muted-foreground">
                  Chargement de l'e-book…
                </div>
              }
            >
              <PdfViewer
                courseId={`ebook:${book.id}`}
                pdfUrl={book.pdfUrl}
                printAllowed
              />
            </Suspense>
          ) : (
            <div className="flex items-center justify-center rounded-2xl border border-glass-border bg-card/60 py-24 text-sm text-muted-foreground">
              Chargement de l'e-book…
            </div>
          )}
        </section>
      </div>
    </main>
  );
}