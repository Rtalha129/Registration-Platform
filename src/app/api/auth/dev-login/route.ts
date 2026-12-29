import { NextResponse } from "next/server";
import { DEV_MODE_COOKIE, isDevModeAllowed } from "@/lib/dev-auth";

export async function POST() {
  if (!isDevModeAllowed()) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const response = NextResponse.json({ success: true });
  response.cookies.set(DEV_MODE_COOKIE, "1", {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    secure: false,
  });

  return response;
}
