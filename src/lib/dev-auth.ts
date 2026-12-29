import type { User } from "@/types/models";

export const DEV_MODE_COOKIE = "eventflow_dev_mode";

export const DEV_ORGANIZER_USER: User = {
  id: "00000000-0000-0000-0000-000000000000",
  email: "dev@eventflow.local",
  name: "Developer Mode",
  role: "organizer",
  created_at: "2026-01-01T00:00:00.000Z",
};

/**
 * Strictly enabled only when running in local development mode.
 * Never active in production builds or deployments.
 */
export function isDevModeAllowed(): boolean {
  return process.env.NODE_ENV === "development";
}

export function isDevUser(user: User | null | undefined): boolean {
  return isDevModeAllowed() && user?.id === DEV_ORGANIZER_USER.id;
}
