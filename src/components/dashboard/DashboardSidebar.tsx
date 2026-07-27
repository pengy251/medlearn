import { useEffect, useState } from "react";
import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import {
  LayoutDashboard,
  Layers,
  BookOpen,
  Library,
  TrendingUp,
  ShoppingBag,
  Settings,
  LogOut,
  Menu,
  X,
} from "lucide-react";

import { cn } from "@/lib/utils";
import { useAuthUser } from "@/lib/auth-state";

const MAIN: ReadonlyArray<{ to: string; label: string; icon: typeof LayoutDashboard; exact?: boolean }> = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard, exact: true },
  { to: "/semestres", label: "Semestres", icon: Layers },
  { to: "/ebooks", label: "E-books", icon: BookOpen },
  { to: "/formations", label: "Formations", icon: Library },
];

const PERSONAL: ReadonlyArray<{ to: string; label: string; icon: typeof LayoutDashboard }> = [
  { to: "/dashboard/progression", label: "Progression", icon: TrendingUp },
  { to: "/dashboard/achats", label: "Mes achats", icon: ShoppingBag },
  { to: "/dashboard/parametres", label: "Paramètres", icon: Settings },
];

function NavItem({
  to,
  label,
  icon: Icon,
  active,
  onClick,
}: {
  to: string;
  label: string;
  icon: typeof LayoutDashboard;
  active: boolean;
  onClick?: () => void;
}) {
  return (
    <Link
      to={to as string}
      onClick={onClick}
      className={cn(
        "relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-colors",
        active
          ? "bg-primary/10 text-primary"
          : "text-muted-foreground hover:bg-primary/5 hover:text-foreground",
      )}
    >
      {active && (
        <span className="absolute inset-y-1.5 left-0 w-0.5 rounded-full bg-primary" aria-hidden />
      )}
      <Icon className="size-4" strokeWidth={1.75} />
      <span className="truncate">{label}</span>
    </Link>
  );
}

function SidebarBody({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const navigate = useNavigate();
  const { signOut } = useAuthUser();

  const isActive = (to: string, exact?: boolean) =>
    exact ? pathname === to : pathname === to || pathname.startsWith(to + "/");

  const handleSignOut = () => {
    signOut();
    onNavigate?.();
    navigate({ to: "/", replace: true });
  };

  return (
    <div className="flex h-full flex-col">
      <div className="flex-1 space-y-6 overflow-y-auto p-4">
        <div>
          <p className="mb-2 px-3 text-[0.65rem] uppercase tracking-[0.16em] text-muted-foreground">
            Navigation
          </p>
          <nav className="flex flex-col gap-0.5">
            {MAIN.map((it) => (
              <NavItem
                key={it.to}
                to={it.to}
                label={it.label}
                icon={it.icon}
                active={isActive(it.to, it.exact)}
                onClick={onNavigate}
              />
            ))}
          </nav>
        </div>
        <div>
          <p className="mb-2 px-3 text-[0.65rem] uppercase tracking-[0.16em] text-muted-foreground">
            Personnel
          </p>
          <nav className="flex flex-col gap-0.5">
            {PERSONAL.map((it) => (
              <NavItem
                key={it.to}
                to={it.to}
                label={it.label}
                icon={it.icon}
                active={isActive(it.to)}
                onClick={onNavigate}
              />
            ))}
          </nav>
        </div>
      </div>
      <div className="border-t border-glass-border p-4">
        <button
          type="button"
          onClick={handleSignOut}
          className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive"
        >
          <LogOut className="size-4" strokeWidth={1.75} />
          Déconnexion
        </button>
      </div>
    </div>
  );
}

export function DashboardSidebar() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onEsc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onEsc);
    return () => document.removeEventListener("keydown", onEsc);
  }, [open]);

  return (
    <>
      {/* Mobile trigger */}
      <div className="sticky top-16 z-30 -mx-5 mb-4 flex items-center gap-2 border-b border-glass-border bg-background/85 px-5 py-3 backdrop-blur-md lg:hidden">
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="inline-flex items-center gap-2 rounded-full border border-glass-border bg-glass px-3 py-1.5 text-sm text-muted-foreground"
          aria-label="Ouvrir le menu du dashboard"
        >
          <Menu className="size-4" />
          Menu
        </button>
      </div>

      {/* Desktop sidebar */}
      <aside className="sticky top-20 hidden h-[calc(100vh-6rem)] w-64 shrink-0 rounded-2xl border border-glass-border bg-glass backdrop-blur-md lg:block">
        <SidebarBody />
      </aside>

      {/* Mobile drawer */}
      {open && (
        <div className="fixed inset-0 z-[60] lg:hidden" role="dialog" aria-modal="true">
          <button
            type="button"
            aria-label="Fermer"
            className="absolute inset-0 bg-background/70 backdrop-blur-sm"
            onClick={() => setOpen(false)}
          />
          <div className="absolute inset-y-0 left-0 flex w-72 max-w-[85vw] flex-col border-r border-glass-border bg-background shadow-2xl animate-in slide-in-from-left duration-200">
            <div className="flex items-center justify-between border-b border-glass-border px-4 py-3">
              <p className="text-sm font-medium">Dashboard</p>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="inline-flex size-8 items-center justify-center rounded-full text-muted-foreground hover:bg-primary/10 hover:text-primary"
                aria-label="Fermer le menu"
              >
                <X className="size-4" />
              </button>
            </div>
            <SidebarBody onNavigate={() => setOpen(false)} />
          </div>
        </div>
      )}
    </>
  );
}