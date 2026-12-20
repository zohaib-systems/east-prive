import { createClient } from "@supabase/supabase-js";
import type { Database } from "./database.types";
import { getSupabaseConfig } from "./config";

export function createSupabasePublicClient() {
  const config = getSupabaseConfig();
  if (!config) throw new Error("Supabase is not configured.");

  return createClient<Database>(config.url, config.key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
