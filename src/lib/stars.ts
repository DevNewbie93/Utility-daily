import { supabase, type StarLog, type StarLogType } from "./supabase";

export async function fetchTotalStars(): Promise<number> {
  const { data, error } = await supabase.from("star_logs").select("delta");
  if (error) throw error;
  return (data ?? []).reduce((sum, row) => sum + row.delta, 0);
}

export async function fetchLogsInRange(
  startIso: string,
  endIso: string,
): Promise<StarLog[]> {
  const { data, error } = await supabase
    .from("star_logs")
    .select("*")
    .gte("created_at", startIso)
    .lt("created_at", endIso)
    .order("created_at", { ascending: true });
  if (error) throw error;
  return data ?? [];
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
