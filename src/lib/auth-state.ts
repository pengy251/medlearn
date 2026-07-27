import { useEffect, useState, useCallback } from "react";

const KEY = "medlearn-auth";
const EVENT = "medlearn-auth-change";

export type AuthUser = {
  username?: string;
  faculty?: string;
  year?: string;
};

function read(): AuthUser | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as AuthUser) : null;
  } catch {
    return null;
  }
}

export function setAuthUser(user: AuthUser) {
  window.localStorage.setItem(KEY, JSON.stringify(user));
  window.dispatchEvent(new CustomEvent(EVENT));
}

export function clearAuthUser() {
  window.localStorage.removeItem(KEY);
  window.dispatchEvent(new CustomEvent(EVENT));
}

export function useAuthUser() {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setUser(read());
    setReady(true);
    const onChange = () => setUser(read());
    window.addEventListener(EVENT, onChange);
    window.addEventListener("storage", onChange);
    return () => {
      window.removeEventListener(EVENT, onChange);
      window.removeEventListener("storage", onChange);
    };
  }, []);

  const signOut = useCallback(() => clearAuthUser(), []);
  return { user, isAuthenticated: !!user, ready, signOut };
}