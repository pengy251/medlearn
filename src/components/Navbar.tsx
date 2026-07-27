import { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import { Menu, X, User, ShoppingBag, Settings, LifeBuoy, LogOut } from "lucide-react";

import { Logo } from "@/components/Logo";
import { ThemeToggle } from "@/components/ThemeToggle";
import { ActionLink } from "@/components/ActionButton";
import { NAV_ITEMS } from "@/lib/navigation";
import { useAuthUser } from "@/lib/auth-state";
import { useAdminMock } from "@/lib/admin-auth";
import { signOutEverywhere } from "@/lib/session";

export function Navbar() {
  const [open, setOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const { user, isAuthenticated, ready } = useAuthUser();
  const { isAdmin } = useAdminMock();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const inAdmin = isAdmin && (pathname === "/admin" || pathname.startsWith("/admin/"));
  const displayName = inAdmin ? "Administrateur MedLearn" : (user?.username ?? "MedLearn");
  const initial = (displayName.trim()[0] ?? "M").toUpperCase();
  const navigate = useNavigate();

  const handleSignOut = () => {
    setMenuOpen(false);
    setOpen(false);
    signOutEverywhere();
    navigate({ to: "/", replace: true });
  };

  useEffect(() => {
    if (!menuOpen) return;
    const onDocClick = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    document.addEventListener("mousedown", onDocClick);
    document.addEventListener("keydown", onEsc);
    return () => {
      document.removeEventListener("mousedown", onDocClick);
      document.removeEventListener("keydown", onEsc);
    };
  }, [menuOpen]);

  const menuItems = [
    { to: "/profil", label: "Mon profil", icon: User },
    { to: "/achats", label: "Mes achats", icon: ShoppingBag },
    { to: "/parametres", label: "Paramètres", icon: Settings },
    { to: "/support", label: "Support", icon: LifeBuoy },
  ] as const;

  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-glass-border bg-glass backdrop-blur-xl">
      <nav className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between gap-6 px-5 sm:px-8">
        <Logo />

        <ul className="hidden items-center gap-1 lg:flex">
          {NAV_ITEMS.map((item) => (
            <li key={item.to}>
              <Link
                to={item.to}
                className="hover-glow relative block rounded-full px-3 py-2 text-sm text-muted-foreground after:absolute after:inset-x-3 after:-bottom-0.5 after:h-px after:scale-x-0 after:bg-primary after:transition-transform after:duration-300 hover:text-primary hover:after:scale-x-100 data-[status=active]:text-primary data-[status=active]:after:scale-x-100"
              >
                {item.label}
              </Link>
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-2">
          <ThemeToggle />
          {ready && isAuthenticated ? (
            <>
              <ActionLink
                to="/dashboard"
                variant="ghost"
                size="sm"
                className="hidden sm:inline-flex"
              >
                My Dashboard
              </ActionLink>
              <div ref={menuRef} className="relative">
                <button
                  type="button"
                  onClick={() => setMenuOpen((v) => !v)}
                  aria-haspopup="menu"
                  aria-expanded={menuOpen}
                  aria-label={`Compte de ${displayName}`}
                  className="inline-flex size-9 items-center justify-center rounded-full bg-primary text-sm font-semibold text-primary-foreground shadow-[0_8px_28px_-12px_color-mix(in_oklab,var(--primary)_80%,transparent)] transition-transform hover:scale-105"
                >
                  {initial}
                </button>
                {menuOpen && (
                  <div
                    role="menu"
                    className="absolute right-0 top-[calc(100%+0.625rem)] z-[100] w-64 max-w-[calc(100vw-1.5rem)] origin-top-right rounded-2xl border border-glass-border bg-background/95 p-1.5 shadow-[0_24px_60px_-20px_rgb(0_0_0/0.55)] backdrop-blur-xl animate-in fade-in slide-in-from-top-2 duration-200"
                  >
                    <div className="px-3 pb-2 pt-2">
                      <div className="flex items-center gap-2">
                        <p className="truncate text-sm font-medium text-foreground">{displayName}</p>
                        {inAdmin && (
                          <span className="shrink-0 rounded-full border border-primary/40 bg-primary/10 px-2 py-0.5 text-[0.65rem] font-medium uppercase tracking-[0.1em] text-primary">
                            Admin
                          </span>
                        )}
                      </div>
                      {!inAdmin && user?.faculty && (
                        <p className="truncate text-xs text-muted-foreground">{user.faculty}</p>
                      )}
                    </div>
                    <div className="my-1 h-px bg-glass-border" />
                    {menuItems.map(({ to, label, icon: Icon }) => (
                      <Link
                        key={to}
                        to={to}
                        role="menuitem"
                        onClick={() => setMenuOpen(false)}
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
                      onClick={handleSignOut}
                      className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive"
                    >
                      <LogOut className="size-4" strokeWidth={1.75} />
                      Déconnexion
                    </button>
                  </div>
                )}
              </div>
            </>
          ) : (
            <>
              <ActionLink to="/connexion" variant="quiet" size="sm" className="hidden sm:inline-flex">
                Se connecter
              </ActionLink>
              <ActionLink to="/inscription" size="sm" className="hidden sm:inline-flex">
                S'inscrire
              </ActionLink>
            </>
          )}
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-label="Ouvrir le menu"
            aria-expanded={open}
            className="inline-flex size-9 items-center justify-center rounded-full border border-glass-border bg-glass text-foreground lg:hidden"
          >
            {open ? <X className="size-4" /> : <Menu className="size-4" />}
          </button>
        </div>
      </nav>

      {open && (
        <div className="border-t border-glass-border bg-background/95 px-5 pb-6 pt-3 backdrop-blur-xl lg:hidden">
          <ul className="flex flex-col">
            {NAV_ITEMS.map((item) => (
              <li key={item.to}>
                <Link
                  to={item.to}
                  onClick={() => setOpen(false)}
                  className="block py-3 text-sm text-muted-foreground data-[status=active]:text-primary"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
          <div className="mt-4 flex gap-2 sm:hidden">
            {ready && isAuthenticated ? (
              <>
                <ActionLink to="/dashboard" variant="ghost" size="sm" onClick={() => setOpen(false)}>
                  My Dashboard
                </ActionLink>
                <button
                  type="button"
                  onClick={handleSignOut}
                  className="inline-flex h-9 items-center justify-center rounded-full border border-glass-border bg-glass px-4 text-sm text-muted-foreground"
                >
                  Se déconnecter
                </button>
              </>
            ) : (
              <>
                <ActionLink to="/connexion" variant="ghost" size="sm" onClick={() => setOpen(false)}>
                  Se connecter
                </ActionLink>
                <ActionLink to="/inscription" size="sm" onClick={() => setOpen(false)}>
                  S'inscrire
                </ActionLink>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
