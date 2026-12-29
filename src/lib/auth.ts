import { cookies } from "next/headers";
import { createClient } from "./supabase/server";
import { DEV_MODE_COOKIE, DEV_ORGANIZER_USER, isDevModeAllowed } from "./dev-auth";
import type { User } from "@/types/models";

export interface AuthSession {
  user: User | null;
  isOrganizer: boolean;
  isAuthenticated: boolean;
}

async function getDevFallbackSession(): Promise<AuthSession | null> {
  if (!isDevModeAllowed()) return null;

  const cookieStore = await cookies();
  if (cookieStore.get(DEV_MODE_COOKIE)?.value !== "1") return null;

  return {
    user: DEV_ORGANIZER_USER,
    isOrganizer: true,
    isAuthenticated: true,
  };
}

/**
 * Server-side helper to get the currently authenticated organizer session.
 * Queries Supabase Auth SSR and verifies the organizer role from public.users.
 * In local development only, falls back to the Developer Mode mock organizer
 * when the dev-mode cookie is enabled and no real Supabase session exists.
 */
export async function getOrganizerSession(): Promise<AuthSession> {
  try {
    const supabase = await createClient();
    const {
      data: { user: authUser },
      error,
    } = await supabase.auth.getUser();

    if (error || !authUser) {
      const devSession = await getDevFallbackSession();
      if (devSession) return devSession;

      return {
        user: null,
        isOrganizer: false,
        isAuthenticated: false,
      };
    }

    // Query public.users table to verify role
    let { data: profile } = await supabase
      .from("users")
      .select("*")
      .eq("id", authUser.id)
      .maybeSingle();

    if (!profile) {
      const fallbackRole = (authUser.user_metadata?.role || "organizer") as User["role"];
      const newProfile = {
        id: authUser.id,
        email: authUser.email || "",
        name: authUser.user_metadata?.name || authUser.email?.split("@")[0] || "Organizer",
        role: fallbackRole,
      };

      const { data: insertedProfile } = await supabase
        .from("users")
        .upsert(newProfile)
        .select()
        .maybeSingle();

      if (insertedProfile) {
        profile = insertedProfile;
      }
    }

    const role = (profile?.role || authUser.user_metadata?.role || "organizer") as User["role"];

    const user: User = profile || {
      id: authUser.id,
      email: authUser.email || "",
      name: authUser.user_metadata?.name || authUser.email?.split("@")[0] || null,
      role,
      created_at: authUser.created_at,
    };

    const isOrganizer = user.role === "organizer" || user.role === "admin";

    return {
      user,
      isOrganizer,
      isAuthenticated: true,
    };
  } catch (err) {
    console.error("Auth session check error:", err);
    const devSession = await getDevFallbackSession().catch(() => null);
    if (devSession) return devSession;

    return {
      user: null,
      isOrganizer: false,
      isAuthenticated: false,
    };
  }
}
