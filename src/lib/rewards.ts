import { supabase, type Reward } from "./supabase";

export async function fetchRewards(): Promise<Reward[]> {
  const { data, error } = await supabase
    .from("rewards")
    .select("*")
    .eq("archived", false)
    .order("created_at", { ascending: true });
  if (error) throw error;
  return data ?? [];
}

export async function createReward(input: {
  name: string;
  cost: number;
  icon: string;
}): Promise<Reward> {
  const { data, error } = await supabase
    .from("rewards")
    .insert(input)
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function updateReward(
  id: string,
  input: { name: string; cost: number; icon: string },
): Promise<Reward> {
  const { data, error } = await supabase
    .from("rewards")
    .update(input)
    .eq("id", id)
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function archiveReward(id: string): Promise<void> {
  const { error } = await supabase
    .from("rewards")
    .update({ archived: true })
    .eq("id", id);
  if (error) throw error;
}
