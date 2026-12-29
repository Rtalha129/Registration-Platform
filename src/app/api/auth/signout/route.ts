import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { DEV_MODE_COOKIE } from "@/lib/dev-auth";

export async function POST(_request: NextRequest) {
  try {
    const supabase = await createClient();
    await supabase.auth.signOut();

    const response = NextResponse.json({ success: true, message: "Signed out successfully" });
    response.cookies.delete(DEV_MODE_COOKIE);
    return response;
  } catch (_error) {
    return NextResponse.json({ error: "Failed to sign out" }, { status: 500 });
  }
}
