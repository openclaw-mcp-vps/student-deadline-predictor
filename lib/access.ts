import { cookies } from "next/headers";
import { ACCESS_COOKIE_NAME } from "@/lib/paywall";

export async function hasDashboardAccess() {
  const cookieStore = await cookies();
  return cookieStore.get(ACCESS_COOKIE_NAME)?.value === "granted";
}

export function requestHasDashboardAccess(request: Request) {
  const cookieHeader = request.headers.get("cookie") ?? "";
  return cookieHeader.split(";").some((token) => token.trim() === `${ACCESS_COOKIE_NAME}=granted`);
}
