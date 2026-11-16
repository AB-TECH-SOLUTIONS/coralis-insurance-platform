
import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const runtime = "nodejs";

const ALLOWED_ROLES = ["owner", "admin", "manager", "agent", "viewer"];

export async function GET() {
  const supabase = await createSupabaseServerClient();

  const { data, error } = await supabase.auth.getClaims();

  if (error || !data?.claims?.sub) {
    return NextResponse.json(
      { authorized: false },
      { status: 401 }
    );
  }

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("role, active")
    .eq("id", data.claims.sub)
    .maybeSingle();

  if (
    profileError ||
    !profile ||
    !profile.active ||
    !ALLOWED_ROLES.includes(profile.role)
  ) {
    await supabase.auth.signOut();

    return NextResponse.json(
      { authorized: false },
      { status: 403 }
    );
  }

  return NextResponse.json(
    { authorized: true, role: profile.role },
    {
      headers: {
        "Cache-Control": "no-store",
      },
    }
  );
}
