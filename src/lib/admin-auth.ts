import { useEffect, useState } from "react";

const KEY = "medlearn-admin";
const EVENT = "medlearn-admin-change";

export function isAdminMock(): boolean {
  if (typeof window === "undefined") return false;
  return window.localStorage.getItem(KEY) === "1";
}

export function setAdminMock(v: boolean) {
  if (typeof window === "undefined") return;
  if (v) window.localStorage.setItem(KEY, "1");
  else window.localStorage.removeItem(KEY);
  window.dispatchEvent(new CustomEvent(EVENT));
}

export function useAdminMock() {
  const [isAdmin, setIsAdmin] = useState(false);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    setIsAdmin(isAdminMock());
    setReady(true);
    const on = () => setIsAdmin(isAdminMock());
    window.addEventListener(EVENT, on);
    window.addEventListener("storage", on);
    return () => {
      window.removeEventListener(EVENT, on);
      window.removeEventListener("storage", on);
    };
  }, []);
  return { isAdmin, ready, setAdmin: setAdminMock };
}