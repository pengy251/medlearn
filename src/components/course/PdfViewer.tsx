import {
  ChevronLeft,
  ChevronRight,
  Maximize2,
  Minimize2,
  Printer,
  Search,
  StretchHorizontal,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Document, Page, pdfjs } from "react-pdf";
import "react-pdf/dist/Page/AnnotationLayer.css";
import "react-pdf/dist/Page/TextLayer.css";

import { cn } from "@/lib/utils";
import { getReadingProgress, saveReadingProgress } from "@/lib/course-content";

// Configure pdf.js worker via Vite URL resolution.
pdfjs.GlobalWorkerOptions.workerSrc = new URL(
  "pdfjs-dist/build/pdf.worker.min.mjs",
  import.meta.url,
).toString();

type Props = {
  courseId: string;
  pdfUrl: string;
  printAllowed?: boolean;
};

type Status = "loading" | "ready" | "error" | "missing";

function ToolbarButton({
  onClick,
  disabled,
  label,
  children,
}: {
  onClick?: () => void;
  disabled?: boolean;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      title={label}
      className={cn(
        "inline-flex size-9 items-center justify-center rounded-lg text-muted-foreground transition-colors",
        "hover:bg-primary/10 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60",
        "disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent disabled:hover:text-muted-foreground",
      )}
    >
      {children}
    </button>
  );
}

export function PdfViewer({ courseId, pdfUrl, printAllowed = true }: Props) {
  const [status, setStatus] = useState<Status>("loading");
  const [numPages, setNumPages] = useState(0);
  const [page, setPage] = useState(1);
  const [scale, setScale] = useState(1.1);
  const [fitWidth, setFitWidth] = useState(true);
  const [containerWidth, setContainerWidth] = useState<number>(0);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [resumeHintPage, setResumeHintPage] = useState<number | null>(null);

  const wrapperRef = useRef<HTMLDivElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  const fileProp = useMemo(() => ({ url: pdfUrl }), [pdfUrl]);

  // Restore saved page after load
  useEffect(() => {
    const saved = getReadingProgress(courseId);
    if (saved && saved.page > 1) setResumeHintPage(saved.page);
  }, [courseId]);

  // Persist progress
  useEffect(() => {
    if (status === "ready" && numPages > 0) saveReadingProgress(courseId, page, numPages);
  }, [courseId, page, numPages, status]);

  // Resize observer for fit-width
  useEffect(() => {
    if (!scrollRef.current) return;
    const el = scrollRef.current;
    const ro = new ResizeObserver(() => setContainerWidth(el.clientWidth - 32));
    ro.observe(el);
    setContainerWidth(el.clientWidth - 32);
    return () => ro.disconnect();
  }, []);

  const goPrev = useCallback(() => setPage((p) => Math.max(1, p - 1)), []);
  const goNext = useCallback(
    () => setPage((p) => Math.min(numPages || 1, p + 1)),
    [numPages],
  );
  const zoomIn = useCallback(() => {
    setFitWidth(false);
    setScale((s) => Math.min(3, +(s + 0.2).toFixed(2)));
  }, []);
  const zoomOut = useCallback(() => {
    setFitWidth(false);
    setScale((s) => Math.max(0.5, +(s - 0.2).toFixed(2)));
  }, []);
  const toggleFitWidth = useCallback(() => setFitWidth((v) => !v), []);

  const toggleFullscreen = useCallback(async () => {
    const el = wrapperRef.current;
    if (!el) return;
    if (!document.fullscreenElement) {
      await el.requestFullscreen?.();
    } else {
      await document.exitFullscreen?.();
    }
  }, []);

  useEffect(() => {
    const onFs = () => setIsFullscreen(!!document.fullscreenElement);
    document.addEventListener("fullscreenchange", onFs);
    return () => document.removeEventListener("fullscreenchange", onFs);
  }, []);

  // Keyboard shortcuts
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA")) return;
      if (e.key === "ArrowLeft") goPrev();
      else if (e.key === "ArrowRight") goNext();
      else if (e.key === "+" || e.key === "=") zoomIn();
      else if (e.key === "-") zoomOut();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [goPrev, goNext, zoomIn, zoomOut]);

  const handlePrint = useCallback(() => {
    const w = window.open(pdfUrl, "_blank");
    if (!w) return;
    w.addEventListener("load", () => {
      try {
        w.focus();
        w.print();
      } catch {
        /* noop */
      }
    });
  }, [pdfUrl]);

  const percentRead = numPages ? Math.round((page / numPages) * 100) : 0;
  const effectiveScale = fitWidth ? undefined : scale;
  const effectiveWidth = fitWidth ? containerWidth || undefined : undefined;

  return (
    <div
      ref={wrapperRef}
      className={cn(
        "flex flex-col overflow-hidden rounded-2xl border border-glass-border bg-card/60 backdrop-blur-sm",
        isFullscreen && "rounded-none bg-background",
      )}
    >
      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-1.5 border-b border-glass-border bg-background/40 px-2 py-1.5">
        <div className="flex items-center gap-0.5">
          <ToolbarButton label="Page précédente" onClick={goPrev} disabled={page <= 1}>
            <ChevronLeft className="size-4" />
          </ToolbarButton>
          <div className="flex items-center gap-1 px-1.5 text-xs tabular-nums text-foreground">
            <input
              type="number"
              value={page}
              min={1}
              max={numPages || 1}
              onChange={(e) => {
                const v = Number(e.target.value);
                if (!Number.isNaN(v)) setPage(Math.min(numPages || 1, Math.max(1, v)));
              }}
              aria-label="Page courante"
              className="w-10 rounded border border-glass-border bg-background/60 px-1.5 py-0.5 text-center text-xs outline-none focus:border-primary/60"
            />
            <span className="text-muted-foreground">/ {numPages || "—"}</span>
          </div>
          <ToolbarButton
            label="Page suivante"
            onClick={goNext}
            disabled={!numPages || page >= numPages}
          >
            <ChevronRight className="size-4" />
          </ToolbarButton>
        </div>

        <div className="mx-1 h-6 w-px bg-glass-border" aria-hidden />

        <div className="flex items-center gap-0.5">
          <ToolbarButton label="Zoom arrière" onClick={zoomOut}>
            <ZoomOut className="size-4" />
          </ToolbarButton>
          <span className="min-w-[42px] px-1 text-center text-xs tabular-nums text-muted-foreground">
            {fitWidth ? "Auto" : `${Math.round(scale * 100)}%`}
          </span>
          <ToolbarButton label="Zoom avant" onClick={zoomIn}>
            <ZoomIn className="size-4" />
          </ToolbarButton>
          <ToolbarButton
            label={fitWidth ? "Zoom personnalisé" : "Ajuster à la largeur"}
            onClick={toggleFitWidth}
          >
            <StretchHorizontal className={cn("size-4", fitWidth && "text-primary")} />
          </ToolbarButton>
        </div>

        <div className="mx-1 h-6 w-px bg-glass-border" aria-hidden />

        <div className="flex items-center gap-0.5">
          <ToolbarButton
            label="Rechercher"
            onClick={() => setSearchOpen((v) => !v)}
          >
            <Search className={cn("size-4", searchOpen && "text-primary")} />
          </ToolbarButton>
          <ToolbarButton label="Plein écran" onClick={toggleFullscreen}>
            {isFullscreen ? <Minimize2 className="size-4" /> : <Maximize2 className="size-4" />}
          </ToolbarButton>
          {printAllowed && (
            <ToolbarButton label="Imprimer" onClick={handlePrint}>
              <Printer className="size-4" />
            </ToolbarButton>
          )}
        </div>

        <div className="ml-auto flex items-center gap-2 pr-1 text-xs text-muted-foreground">
          <span>
            Page {page} sur {numPages || "—"}
          </span>
          <span aria-hidden>·</span>
          <span>{percentRead}% lu</span>
        </div>
      </div>

      {searchOpen && (
        <div className="flex items-center gap-2 border-b border-glass-border bg-background/40 px-3 py-2">
          <Search className="size-3.5 text-muted-foreground" />
          <input
            type="search"
            autoFocus
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Rechercher dans le résumé…"
            className="flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
          />
          <button
            type="button"
            onClick={() => {
              setSearchQuery("");
              setSearchOpen(false);
            }}
            className="text-xs text-muted-foreground hover:text-foreground"
          >
            Fermer
          </button>
        </div>
      )}

      {resumeHintPage && status === "ready" && page === 1 && (
        <div className="flex items-center justify-between gap-3 border-b border-glass-border bg-primary/5 px-4 py-2 text-xs text-foreground">
          <span>Reprendre à la page {resumeHintPage}</span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setPage(resumeHintPage);
                setResumeHintPage(null);
              }}
              className="rounded-full bg-primary px-3 py-1 text-[11px] font-medium text-primary-foreground hover:opacity-90"
            >
              Reprendre
            </button>
            <button
              type="button"
              onClick={() => setResumeHintPage(null)}
              className="text-[11px] text-muted-foreground hover:text-foreground"
            >
              Ignorer
            </button>
          </div>
        </div>
      )}

      {/* Viewer */}
      <div
        ref={scrollRef}
        className="relative flex-1 overflow-auto bg-background/40"
        style={{ minHeight: isFullscreen ? "calc(100vh - 120px)" : "72vh" }}
      >
        {status === "loading" && (
          <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 bg-background/60 text-sm text-muted-foreground">
            <div className="size-6 animate-spin rounded-full border-2 border-primary/30 border-t-primary" />
            <p>Chargement du résumé…</p>
          </div>
        )}
        {status === "error" && (
          <div className="flex h-full flex-col items-center justify-center gap-2 px-6 py-16 text-center">
            <h3 className="text-lg font-semibold text-foreground">
              Impossible d'afficher ce résumé
            </h3>
            <p className="text-sm text-muted-foreground">
              Veuillez réessayer dans quelques instants.
            </p>
          </div>
        )}
        <div className="flex justify-center py-4">
          <Document
            file={fileProp}
            onLoadSuccess={({ numPages: n }) => {
              setNumPages(n);
              setStatus("ready");
            }}
            onLoadError={() => setStatus("error")}
            loading={null}
            error={null}
          >
            <Page
              pageNumber={page}
              width={effectiveWidth}
              scale={effectiveScale}
              renderAnnotationLayer
              renderTextLayer
              customTextRenderer={
                searchQuery
                  ? ({ str }) => {
                      const q = searchQuery.trim();
                      if (!q) return str;
                      const re = new RegExp(
                        `(${q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")})`,
                        "gi",
                      );
                      return str.replace(re, '<mark class="bg-primary/40 text-foreground">$1</mark>');
                    }
                  : undefined
              }
              className="shadow-lg"
            />
          </Document>
        </div>
      </div>
    </div>
  );
}