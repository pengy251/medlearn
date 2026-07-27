// Temporary local development persistence — replace with Supabase.
import { useCallback, useEffect, useState } from "react";

const KEY = "medlearn:admin-profile";
const EVENT = "medlearn-admin-profile-change";

export type AdminProfile = {
  displayName: string;
  email: string;
  role: string;
  status: string;
  lastLogin: string;
  avatarUrl: string;
};

const DEFAULTS: AdminProfile = {
  displayName: "Administrateur MedLearn",
  email: "admin@medlearn.ma",
  role: "Admin",
  status: "Actif",
  lastLogin: "Aujourd'hui à 09:24",
  avatarUrl:
    "https://ui-avatars.com/api/?name=Admin+MedLearn&background=0F2A43&color=22D3EE&size=160",
};

function read(): AdminProfile {
  if (typeof window === "undefined") return DEFAULTS;
  try {
    return { ...DEFAULTS, ...(JSON.parse(window.localStorage.getItem(KEY) ?? "{}") as Partial<AdminProfile>) };
  } catch {
    return DEFAULTS;
  }
}

// Temporary local development persistence — replace with Supabase.
export function saveAdminProfile(patch: Partial<AdminProfile>) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(KEY, JSON.stringify({ ...read(), ...patch }));
  window.dispatchEvent(new CustomEvent(EVENT));
}

export function useAdminProfile() {
  const [profile, setProfile] = useState<AdminProfile>(DEFAULTS);
  const refresh = useCallback(() => setProfile(read()), []);

  useEffect(() => {
    refresh();
    const on = () => refresh();
    window.addEventListener(EVENT, on);
    window.addEventListener("storage", on);
    return () => {
      window.removeEventListener(EVENT, on);
      window.removeEventListener("storage", on);
    };
  }, [refresh]);

  return { profile, save: saveAdminProfile };
}
