import { type ReactNode } from "react";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

/**
 * Shared admin dialog: fixed header, scrollable body, fixed footer.
 * Rendered through the Radix portal so it always sits above the admin chrome
 * and never grows past the viewport.
 */
export function Modal({
  open,
  onClose,
  title,
  children,
  footer,
  size = "md",
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  footer?: ReactNode;
  size?: "sm" | "md" | "lg";
}) {
  const sizeCls = size === "lg" ? "sm:max-w-3xl" : size === "sm" ? "sm:max-w-sm" : "sm:max-w-lg";
  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent
        className={cn(
          "flex max-h-[calc(100dvh-2rem)] w-[calc(100vw-2rem)] max-w-none flex-col gap-0 overflow-hidden rounded-2xl border-glass-border bg-background p-0 shadow-2xl",
          sizeCls,
        )}
      >
        <DialogHeader className="shrink-0 border-b border-glass-border px-5 py-4 text-left">
          <DialogTitle className="pr-10 text-lg leading-tight sm:text-xl">{title}</DialogTitle>
        </DialogHeader>
        <div className="min-h-0 flex-1 overflow-y-auto px-5 py-4">{children}</div>
        {footer && (
          <DialogFooter className="shrink-0 flex-col gap-2 border-t border-glass-border px-5 py-4 sm:flex-row sm:justify-end sm:space-x-0 [&>button]:w-full [&>button]:justify-center sm:[&>button]:w-auto">
            {footer}
          </DialogFooter>
        )}
      </DialogContent>
    </Dialog>
  );
}


export function BtnPrimary({ children, ...props }: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type="button"
      {...props}
      className={cn(
        "inline-flex items-center gap-2 rounded-full bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition hover:-translate-y-0.5 hover:shadow-lg disabled:opacity-50",
        props.className,
      )}
    >
      {children}
    </button>
  );
}

export function BtnGhost({ children, ...props }: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type="button"
      {...props}
      className={cn(
        "inline-flex items-center gap-2 rounded-full border border-glass-border bg-glass px-4 py-2 text-sm text-foreground transition hover:border-primary/50 hover:text-primary",
        props.className,
      )}
    >
      {children}
    </button>
  );
}

export function BtnDanger({ children, ...props }: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type="button"
      {...props}
      className={cn(
        "inline-flex items-center gap-2 rounded-full border border-destructive/40 bg-destructive/10 px-4 py-2 text-sm text-destructive transition hover:bg-destructive/20",
        props.className,
      )}
    >
      {children}
    </button>
  );
}