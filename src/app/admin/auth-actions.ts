"use server";

import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/supabase/admin";

export async function signOutAdmin() {
  const supabase = await requireAdmin();
  const { error } = await supabase.auth.signOut();
  if (error) throw new Error(`Could not sign out: ${error.message}`);
  redirect("/admin/login");
}
