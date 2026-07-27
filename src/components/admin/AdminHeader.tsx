import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { User, Settings, ArrowLeft, LogOut } from "lucide-react";

import { Logo } from "@/components/Logo";
import { ThemeToggle } from "@/components/ThemeToggle";
import { signOutEverywhere } from "@/lib/session";
import { useAdminProfile } from "@/lib/admin-profile";

const MENU = [
  { to: "/admin/profil", label: "Mon profil", icon: User },
  { to: "/admin/parametres", label: "Paramètres admin", icon: Settings },
  { to: "/dashboard", label: "Retour à MedLearn", icon: ArrowLeft },
] as const;

/** Admin-only header. The public/student navbar is never rendered inside /admin/*. */
export function AdminHeader() {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();
  const { profile } = useAdminProfile();

  useEffect(() => {
    if (!open) return;
    const onClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    const onEsc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onClick);
    document.addEventListener("keydown", onEsc);
    return () => {
      document.removeEventListener("mousedown", onClick);
      document.removeEventListener("keydown", onEsc);
    };
  }, [open]);

  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-glass-border bg-glass backdrop-blur-xl">
      <div className="mx-auto flex h-16 w-full max-w-[1400px] items-center justify-between gap-4 px-5 sm:px-8">
        <div className="flex items-center gap-3">
          <Logo compact />
          <div className="hidden items-center gap-2 sm:flex">
            <span className="font-display text-lg font-semibold tracking-tight">
              <span className="text-foreground">Med</span>
              <span className="text-primary">Learn</span>
            </span>
            <span className="rounded-full border border-primary/40 bg-primary/10 px-2 py-0.5 text-[0.65rem] font-medium uppercase tracking-[0.1em] text-primary">
              Admin
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <ThemeToggle />
          <div ref={ref} className="relative">
            <button
              type="button"
              onClick={() => setOpen((v) => !v)}
              aria-haspopup="menu"
              aria-expanded={open}
              aria-label="Compte administrateur"
              className="inline-flex size-9 items-center justify-center rounded-full bg-primary text-sm font-semibold text-primary-foreground transition-transform hover:scale-105"
            >
              A
            </button>
            {open && (
              <div
                role="menu"
                className="absolute right-0 top-[calc(100%+0.625rem)] z-[100] w-64 max-w-[calc(100vw-1.5rem)] origin-top-right rounded-2xl border border-glass-border bg-background/95 p-1.5 shadow-[0_24px_60px_-20px_rgb(0_0_0/0.55)] backdrop-blur-xl"
              >
                <div className="px-3 pb-2 pt-2">
                  <div className="flex items-center gap-2">
                    <p className="truncate text-sm font-medium text-foreground">{profile.displayName}</p>
                    <span className="shrink-0 rounded-full border border-primary/40 bg-primary/10 px-2 py-0.5 text-[0.65rem] font-medium uppercase tracking-[0.1em] text-primary">
                      Admin
                    </span>
                  </div>
                  <p className="truncate text-xs text-muted-foreground">{profile.email}</p>
                </div>
                <div className="my-1 h-px bg-glass-border" />
                {MENU.map(({ to, label, icon: Icon }) => (
                  <Link
                    key={to}
                    to={to}
                    role="menuitem"
                    onClick={() => setOpen(false)}
                    className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-muted-foreground transition-colors hover:bg-primary/10 hover:text-primary"
                  >
                    <Icon className="size-4" strokeWidth={1.75} />
                    {label}
                  </Link>
                ))}
                <div className="my-1 h-px bg-glass-border" />
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setOpen(false);
                    signOutEverywhere();
                    navigate({ to: "/", replace: true });
                  }}
                  className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive"
                >
                  <LogOut className="size-4" strokeWidth={1.75} />
                  Déconnexion
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
