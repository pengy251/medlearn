export type NavItem = {
  label: string;
  to: "/semestres" | "/ebooks" | "/formations" | "/clinique" | "/internat-residanat";
};

export const NAV_ITEMS: NavItem[] = [
  { label: "Semestres", to: "/semestres" },
  { label: "E-books", to: "/ebooks" },
  { label: "Formations", to: "/formations" },
  { label: "Clinique", to: "/clinique" },
  { label: "Internat / Résidanat", to: "/internat-residanat" },
];

/** Lien vers les messages privés Instagram MedLearn. */
export const INSTAGRAM_DM_URL = "https://ig.me/m/medlearn.ma";
export const INSTAGRAM_URL = "https://instagram.com/medlearn.ma";
export const TIKTOK_URL = "https://tiktok.com/@medlearn.ma";
