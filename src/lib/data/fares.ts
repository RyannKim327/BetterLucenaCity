import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { FareRate } from "@/types/fare";

let cachedClient: SupabaseClient | null = null;

function publicClient(): SupabaseClient | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return null;

  if (!cachedClient) {
    cachedClient = createClient(url, key, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
  }
  return cachedClient;
}

const FARE_COLUMNS =
  "id, vehicle_type, variant, locality, base_fare, base_km, per_km, discounted_base_fare, discounted_per_km, effective_month, ordinance, notes, data_source, date_added";

export async function getTransportFares(): Promise<FareRate[]> {
  const supa = publicClient();
  if (!supa) return [];

  const { data, error } = await supa
    .from("transport_fares")
    .select(FARE_COLUMNS)
    .not("approved_by", "is", null)
    .order("effective_month", { ascending: false })
    .order("vehicle_type", { ascending: true })
    .order("variant", { ascending: true });

  if (error) return [];
  return (data ?? []) as FareRate[];
}
