-- ดาวโชแปง: ยอดดาวรวมคำนวณที่ฐานข้อมูล (ส่งกลับตัวเลขเดียว แทนการดึงทุกแถว)
-- Additive only: creates one read-only function. No table changes, no data writes.
-- Run once in the Supabase SQL editor (this project has no Supabase CLI setup).
--
-- security invoker = the function runs with the caller's rights, so the existing
-- RLS select policy on star_logs ("anon can read star_logs") still applies.

create or replace function public.star_total()
returns bigint
language sql
stable
security invoker
set search_path = public
as $$
  select coalesce(sum(delta), 0)::bigint from public.star_logs;
$$;

revoke all on function public.star_total() from public;
grant execute on function public.star_total() to anon, authenticated;
