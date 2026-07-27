// Temporary local development persistence — replace with Supabase.
import { useCallback, useEffect, useState } from "react";

const KEY = "medlearn:settings";
const EVENT = "medlearn-settings-change";
const THEME_KEY = "medlearn-theme";

export type ThemeMode = "system" | "light" | "dark";

export type Settings = {
  theme: ThemeMode;
  language: "fr" | "ar";
  restoreLastContent: boolean;
  rememberPdfPage: boolean;
  rememberVideoPosition: boolean;
  rememberQcmAnswers: boolean;
  notifyAccessActivated: boolean;
  notifyNewContent: boolean;
  notifyAnnouncements: boolean;
};

export const DEFAULT_SETTINGS: Settings = {
  theme: "dark",
  language: "fr",
  restoreLastContent: true,
  rememberPdfPage: true,
  rememberVideoPosition: true,
  rememberQcmAnswers: true,
  notifyAccessActivated: true,
  notifyNewContent: true,
  notifyAnnouncements: false,
};

function read(): Settings {
  if (typeof window === "undefined") return DEFAULT_SETTINGS;
  try {
    return { ...DEFAULT_SETTINGS, ...(JSON.parse(window.localStorage.getItem(KEY) ?? "{}") as Partial<Settings>) };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function applyThemeMode(mode: ThemeMode) {
  if (typeof window === "undefined") return;
  const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
  const dark = mode === "dark" || (mode === "system" && prefersDark);
  document.documentElement.classList.toggle("dark", dark);
  document.documentElement.style.colorScheme = dark ? "dark" : "light";
  // Keeps the navbar toggle in sync.
  window.localStorage.setItem(THEME_KEY, dark ? "dark" : "light");
}

export function useSettings() {
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setSettings(read());
    setReady(true);
    const on = () => setSettings(read());
    window.addEventListener(EVENT, on);
    window.addEventListener("storage", on);
    return () => {
      window.removeEventListener(EVENT, on);
      window.removeEventListener("storage", on);
    };
  }, []);

  // Temporary local development persistence — replace with Supabase.
  const update = useCallback((patch: Partial<Settings>) => {
    const next = { ...read(), ...patch };
    window.localStorage.setItem(KEY, JSON.stringify(next));
    if (patch.theme) applyThemeMode(patch.theme);
    setSettings(next);
    window.dispatchEvent(new CustomEvent(EVENT));
  }, []);

  return { settings, ready, update };
}
