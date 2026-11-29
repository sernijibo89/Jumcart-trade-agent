// Supabase clients. The app works without keys — callers must check
// supabaseIsConfigured() first and fail gracefully when it is false.

import { createClient, type SupabaseClient } from "@supabase/supabase-js";

export function supabaseIsConfigured(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
      process.env.SUPABASE_SERVICE_ROLE_KEY,
  );
}

export function getServiceClient(): SupabaseClient | null {
  if (!supabaseIsConfigured()) return null;
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL as string,
    process.env.SUPABASE_SERVICE_ROLE_KEY as string,
    { auth: { persistSession: false } },
  );
}
