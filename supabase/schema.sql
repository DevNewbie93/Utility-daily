-- ดาวโชแปง (Chopin Stars) — schema
-- Run this once in the Supabase SQL editor for a new project.

-- ตารางบันทึกทุกการเปลี่ยนแปลงของดาว (source of truth เดียว ไม่เก็บยอดรวมแยกไว้ที่อื่น)
create table star_logs (
  id uuid primary key default gen_random_uuid(),
  delta integer not null,              -- ค่าที่เปลี่ยน เช่น +1, -5, หรือค่าที่คำนวณจากการแก้ตรงๆ
  type text not null default 'adjust', -- 'adjust' | 'direct_set' | 'redeem'
  note text,                           -- เหตุผล/ชื่อรางวัลที่แลก (optional)
  actor text,                          -- 'ป๊า' | 'หม่ามี๊' | null (เผื่ออยากรู้ว่าใครกด)
  created_at timestamptz not null default now()
);

-- ตารางของรางวัลที่ตั้งเอง
create table rewards (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  cost integer not null,
  icon text not null,          -- emoji เช่น '🍦', '🎮'
  archived boolean not null default false,
  created_at timestamptz not null default now()
);

create index idx_star_logs_created_at on star_logs (created_at);

-- ยอดดาวปัจจุบัน = sum(star_logs.delta) เสมอ (คำนวณสด ไม่เก็บ cache ยอดรวมแยก)
-- การแลกรางวัล = insert แถวใหม่ลง star_logs ด้วย delta = -cost, type = 'redeem', note = ชื่อรางวัล

-- เปิด Row Level Security พร้อม policy แบบเปิดกว้าง (แอพครอบครัวใช้ passcode กันฝั่ง client
-- อยู่แล้ว ไม่มีระบบ auth ผู้ใช้ จึงอนุญาต anon key อ่าน/เขียนได้ตรงๆ)
alter table star_logs enable row level security;
alter table rewards enable row level security;

create policy "anon can read star_logs" on star_logs for select using (true);
create policy "anon can insert star_logs" on star_logs for insert with check (true);

create policy "anon can read rewards" on rewards for select using (true);
create policy "anon can insert rewards" on rewards for insert with check (true);
create policy "anon can update rewards" on rewards for update using (true);
