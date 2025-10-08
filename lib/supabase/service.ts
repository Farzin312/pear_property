import { createClient } from "@supabase/supabase-js";
import { Env } from "../zod/env";

export function createSupabaseServiceClient() {
  if (!Env.NEXT_PUBLIC_SUPABASE_URL) {
    throw new Error("NEXT_PUBLIC_SUPABASE_URL is not set");
  }
  return createClient(Env.NEXT_PUBLIC_SUPABASE_URL, Env.SUPABASE_SERVICE_ROLE_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { headers: { "X-Client-Info": "pearproperty-webhook" } },
  });
}
