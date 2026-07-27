import { useEffect, useState } from "react";
import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import {
  LayoutDashboard,
  Users,
  KeyRound,
  Image as ImageIcon,
  Settings,
  ArrowLeft,
  LogOut,
  Menu,
  X,
  FolderTree,
  Layers,
  Library,
  GraduationCap,
} from "lucide-react";

import { cn } from "@/lib/utils";
import { useAuthUser } from "@/lib/auth-state";
import { setAdminMock } from "@/lib/admin-auth";

type Item = { to: string; label: string; icon: typeof LayoutDashboard; exact?: boolean };

const OVERVIEW: Item[] = [{ to: "/admin", label: "Dashboard", icon: LayoutDashboard, exact: true }];
const USERS: Item[] = [
  { to: "/admin/utilisateurs", label: "Utilisateurs", icon: Users },
  { to: "/admin/activations", label: "Activations", icon: KeyRound },
];
const CONTENT: Item[] = [
  { to: "/admin/contenu", label: "Explorateur", icon: FolderTree, exact: true },
  { to: "/admin/contenu/semestres", label: "Semestres", icon: Layers },
  { to: "/admin/contenu/ebooks", label: "E-books", icon: Library },
  { to: "/admin/contenu/formations", label: "Formations", icon: GraduationCap },
];
const SYSTEM: Item[] = [
  { to: "/admin/medias", label: "Médias", icon: ImageIcon },
  { to: "/admin/parametres", label: "Paramètres", icon: Settings },
];

function NavItem({ it, active, onClick }: { it: Item; active: boolean; onClick?: () => void }) {
  const Icon = it.icon;
  return (
    <Link
      to={it.to}
      onClick={onClick}
      className={cn(
        "relative flex items-center gap-3 rounded-xl px-3 py-2 text-sm transition-colors",
        active
          ? "bg-primary/10 text-primary"
          : "text-muted-foreground hover:bg-primary/5 hover:text-foreground",
      )}
    >
      {active && <span className="absolute inset-y-1.5 left-0 w-0.5 rounded-full bg-primary" aria-hidden />}
      <Icon className="size-4" strokeWidth={1.75} />
      <span className="truncate">{it.label}</span>
    </Link>
  );
}

function Section({ title, items, pathname, onNavigate }: { title: string; items: Item[]; pathname: string; onNavigate?: () => void }) {
  return (
    <div>
      <p className="mb-2 px-3 text-[0.65rem] uppercase tracking-[0.16em] text-muted-foreground">{title}</p>
      <nav className="flex flex-col gap-0.5">
        {items.map((it) => {
          const active = it.exact ? pathname === it.to : pathname === it.to || pathname.startsWith(it.to + "/");
          return <NavItem key={it.to} it={it} active={active} onClick={onNavigate} />;
        })}
      </nav>
    </div>
  );
}

function SidebarBody({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const navigate = useNavigate();
  const { signOut } = useAuthUser();

  return (
    <div className="flex h-full flex-col">
      <div className="flex-1 space-y-6 overflow-y-auto p-4">
        <Section title="Overview" items={OVERVIEW} pathname={pathname} onNavigate={onNavigate} />
        <Section title="Utilisateurs" items={USERS} pathname={pathname} onNavigate={onNavigate} />
        <Section title="Contenu" items={CONTENT} pathname={pathname} onNavigate={onNavigate} />
        <Section title="Système" items={SYSTEM} pathname={pathname} onNavigate={onNavigate} />
      </div>
      <div className="space-y-1 border-t border-glass-border p-4">
        <Link
          to="/dashboard"
          onClick={onNavigate}
          className="flex items-center gap-3 rounded-xl px-3 py-2 text-sm text-muted-foreground hover:bg-primary/5 hover:text-foreground"
        >
          <ArrowLeft className="size-4" strokeWidth={1.75} />
          Retour à MedLearn
        </Link>
        <button
          type="button"
          onClick={() => {
            setAdminMock(false);
            signOut();
            onNavigate?.();
            navigate({ to: "/", replace: true });
          }}
          className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-sm text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
        >
          <LogOut className="size-4" strokeWidth={1.75} />
          Déconnexion
        </button>
      </div>
    </div>
  );
}

export function AdminSidebar() {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (!open) return;
    const on = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", on);
    return () => document.removeEventListener("keydown", on);
  }, [open]);

  return (
    <>
      <div className="sticky top-16 z-30 -mx-5 mb-4 flex items-center gap-2 border-b border-glass-border bg-background/85 px-5 py-3 backdrop-blur-md lg:hidden">
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="inline-flex items-center gap-2 rounded-full border border-glass-border bg-glass px-3 py-1.5 text-sm text-muted-foreground"
          aria-label="Ouvrir le menu admin"
        >
          <Menu className="size-4" />
          Menu admin
        </button>
      </div>

      <aside className="sticky top-20 hidden h-[calc(100vh-6rem)] w-64 shrink-0 rounded-2xl border border-glass-border bg-glass backdrop-blur-md lg:block">
        <SidebarBody />
      </aside>

      {open && (
        <div className="fixed inset-0 z-[60] lg:hidden" role="dialog" aria-modal="true">
          <button aria-label="Fermer" className="absolute inset-0 bg-background/70 backdrop-blur-sm" onClick={() => setOpen(false)} />
          <div className="absolute inset-y-0 left-0 flex w-72 max-w-[85vw] flex-col border-r border-glass-border bg-background shadow-2xl">
            <div className="flex items-center justify-between border-b border-glass-border px-4 py-3">
              <p className="text-sm font-medium">Admin</p>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="inline-flex size-8 items-center justify-center rounded-full text-muted-foreground hover:bg-primary/10 hover:text-primary"
                aria-label="Fermer"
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