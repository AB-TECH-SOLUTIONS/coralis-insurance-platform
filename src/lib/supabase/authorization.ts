
import "server-only";

import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";

const ALLOWED_ROLES = ["owner", "admin", "manager", "agent", "viewer"];

export async function requireAdmin() {
  const supabase = await createSupabaseServerClient();

  const { data, error } = await supabase.auth.getClaims();

  if (error || !data?.claims?.sub) {
    redirect("/admin/connexion");
  }

  const userId = data.claims.sub;

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("id, display_name, role, active")
    .eq("id", userId)
    .maybeSingle();

  if (
    profileError ||
    !profile ||
    !profile.active ||
    !ALLOWED_ROLES.includes(profile.role)
  ) {
    await supabase.auth.signOut();
    redirect("/admin/connexion?error=access");
  }

  return { supabase, profile };
}

export async function requireOwner() {
  const result = await requireAdmin();

  if (result.profile.role !== "owner") {
    redirect("/admin/dashboard?error=owner");
  }

  return result;
}