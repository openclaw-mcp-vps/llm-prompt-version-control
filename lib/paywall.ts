import type { NextRequest } from "next/server";

export const ACCESS_COOKIE = "lpvc_paid";

export function hasAccessCookie(value: string | undefined) {
  return value === "1";
}

export function requestHasPaidAccess(request: NextRequest) {
  return hasAccessCookie(request.cookies.get(ACCESS_COOKIE)?.value);
}
