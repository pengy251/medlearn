// Temporary local development persistence — replace with Supabase.
import { clearAuthUser } from "@/lib/auth-state";
import { setAdminMock } from "@/lib/admin-auth";

/**
 * Clears the temporary authenticated state and the temporary admin state.
 * Unrelated preferences (theme, settings) are intentionally preserved.
 */
export function signOutEverywhere() {
  if (typeof window === "undefined") return;
  setAdminMock(false);
  clearAuthUser();
}
