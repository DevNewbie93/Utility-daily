import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export type StarLogType = "adjust" | "direct_set" | "redeem";

export type StarLog = {
  id: string;
  delta: number;
  type: StarLogType;
  note: string | null;
  actor: string | null;
  created_at: string;
};

export type Reward = {
  id: string;
  name: string;
  cost: number;
  icon: string;
  archived: boolean;
  created_at: string;
};
