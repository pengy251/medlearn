// Temporary local development persistence — replace with Supabase.
import { useCallback, useEffect, useState } from "react";

import { useAuthUser, type AuthUser } from "@/lib/auth-state";

const KEY = "medlearn:profile";
const EVENT = "medlearn-profile-change";

export type Profile = {
  username: string;
  email: string;
  faculty: string;
  year: string;
  avatarUrl: string | null;
  registeredAt: string;
};

export const FACULTIES = [
  "Faculté de Médecine et de Pharmacie de Marrakech",
  "Faculté de Médecine et de Pharmacie de Casablanca",
  "Faculté de Médecine et de Pharmacie de Rabat",
  "Faculté de Médecine, de Pharmacie et de Médecine Dentaire de Fès",
  "Faculté de Médecine et de Pharmacie d'Oujda",
  "Faculté de Médecine et de Pharmacie de Tanger",
  "Faculté de Médecine et de Pharmacie d'Agadir",
];

export const YEARS = ["1ère année", "2ème année", "3ème année", "4ème année", "5ème année", "6ème année"];

function readStored(): Partial<Profile> {
  if (typeof window === "undefined") return {};
  try {
    return JSON.parse(window.localStorage.getItem(KEY) ?? "{}") as Partial<Profile>;
  } catch {
    return {};
  }
}

export function slugifyEmailLocal(name: string) {
  return name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "") // keep accented letters (é → e) instead of dropping them
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ".")
    .replace(/^\.|\.$/g, "");
}

export function buildProfile(user: AuthUser | null): Profile {
  const stored = readStored();
  const username = stored.username ?? user?.username ?? "Étudiant MedLearn";
  const fallbackEmail = `${slugifyEmailLocal(username)}@gmail.com`;
  // Repair the legacy mock email that dropped the leading accented character.
  const storedEmail = stored.email === "tudiant.medlearn@gmail.com" ? undefined : stored.email;
  const email = storedEmail ?? fallbackEmail;
  return {
    username,
    email,
    faculty: stored.faculty ?? user?.faculty ?? FACULTIES[0],
    year: stored.year ?? user?.year ?? YEARS[2],
    avatarUrl:
      stored.avatarUrl ??
      `https://ui-avatars.com/api/?name=${encodeURIComponent(username)}&background=0F2A43&color=22D3EE&size=160`,
    registeredAt: stored.registeredAt ?? "12 septembre 2025",
  };
}

// Temporary local development persistence — replace with Supabase.
export function saveProfile(patch: Partial<Profile>) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(KEY, JSON.stringify({ ...readStored(), ...patch }));
  window.dispatchEvent(new CustomEvent(EVENT));
}

export function useProfile() {
  const { user, ready } = useAuthUser();
  const [profile, setProfile] = useState<Profile>(() => buildProfile(null));

  const refresh = useCallback(() => setProfile(buildProfile(user)), [user]);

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

  return { profile, ready, save: saveProfile };
}
