import { createClient, type SupabaseClient } from "@supabase/supabase-js";

export function isLeadRadarSupabaseConfigured(): boolean {
  return Boolean(
    process.env.LEADRADAR_SUPABASE_URL?.trim() &&
      process.env.LEADRADAR_SUPABASE_ANON_KEY?.trim() &&
      process.env.LEADRADAR_SUPABASE_SECRET?.trim(),
  );
}

export function getLeadRadarSecret(): string {
  const secret = process.env.LEADRADAR_SUPABASE_SECRET?.trim();
  if (!secret) throw new Error("LEADRADAR_SUPABASE_SECRET lipsește.");
  return secret;
}

let cached: SupabaseClient | null = null;

export function getLeadRadarSupabase() {
  if (cached) return cached;
  const url = process.env.LEADRADAR_SUPABASE_URL?.trim();
  const key = process.env.LEADRADAR_SUPABASE_ANON_KEY?.trim();
  if (!url || !key) {
    throw new Error("LeadRadar Supabase nu este configurat.");
  }
  cached = createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  return cached;
}
