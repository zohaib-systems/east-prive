import { redirect } from "next/navigation";
import { isSupabaseConfigured } from "./config";
import { createSupabaseServerClient } from "./server";

export async function requireAdmin() {
  if (!isSupabaseConfigured()) redirect("/admin/login?setup=required");

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.auth.getClaims();
  if (error || !data?.claims?.sub) redirect("/admin/login");

  const { data: membership, error: membershipError } = await supabase
    .from("admin_users")
    .select("user_id")
    .eq("user_id", data.claims.sub)
    .maybeSingle();

  if (membershipError) throw new Error(`Could not verify admin access: ${membershipError.message}`);
  if (!membership) redirect("/admin/login?error=not-admin");
  return supabase;
}
