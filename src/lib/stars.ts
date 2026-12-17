import { supabase, type StarLog, type StarLogType } from "./supabase";

// Supabase/PostgREST returns at most 1000 rows per request (project "Max rows"
// setting). Once star_logs grew past 1000 rows the total froze at the sum of the
// first page, so every refresh showed the same old number. Page through all rows.
const PAGE_SIZE = 1000;

// Preferred path: the database sums star_logs and returns one number
// (supabase/migrations/20261217_star_total.sql). If that function is missing or
// errors, fall back to paging through every row so the total is still correct.
export async function fetchTotalStars(): Promise<number> {
  const { data, error } = await supabase.rpc("star_total");
  if (!error && data !== null && Number.isFinite(Number(data))) {
    return Number(data);
  }
  return fetchTotalStarsPaged();
}

export async function fetchTotalStarsPaged(): Promise<number> {
  let total = 0;
  for (let from = 0; ; from += PAGE_SIZE) {
    const { data, error } = await supabase
      .from("star_logs")
      .select("delta")
      .order("created_at", { ascending: true })
      .order("id", { ascending: true })
      .range(from, from + PAGE_SIZE - 1);
    if (error) throw error;
    const rows = data ?? [];
    total += rows.reduce((sum, row) => sum + row.delta, 0);
    if (rows.length < PAGE_SIZE) return total;
  }
}

export async function fetchLogsInRange(
  startIso: string,
  endIso: string,
): Promise<StarLog[]> {
  const all: StarLog[] = [];
  for (let from = 0; ; from += PAGE_SIZE) {
    const { data, error } = await supabase
      .from("star_logs")
      .select("*")
      .gte("created_at", startIso)
      .lt("created_at", endIso)
      .order("created_at", { ascending: true })
      .order("id", { ascending: true })
      .range(from, from + PAGE_SIZE - 1);
    if (error) throw error;
    const rows = data ?? [];
    all.push(...rows);
    if (rows.length < PAGE_SIZE) return all;
  }
}

export async function insertStarLog(input: {
  delta: number;
  type: StarLogType;
  note?: string | null;
  actor?: string | null;
}): Promise<StarLog> {
  const { data, error } = await supabase
    .from("star_logs")
    .insert({
      delta: input.delta,
      type: input.type,
      note: input.note ?? null,
      actor: input.actor ?? null,
    })
    .select()
    .single();
  if (error) throw error;
  return data;
}
