export const ACCESS_COOKIE_NAME = "sdp_access";

export const ACCESS_COOKIE_TTL_SECONDS = 60 * 60 * 24 * 30;

export function normalizeEmail(email: string) {
  return email.trim().toLowerCase();
}
