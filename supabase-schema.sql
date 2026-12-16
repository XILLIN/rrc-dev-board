-- ============================================================================
-- Reruncommu Dev Board — Supabase Realtime + SQL Schema
-- วิธีใช้: คัดลอกไฟล์นี้ทั้งหมดไปวางใน Supabase → SQL Editor แล้วกด Run ครั้งเดียว
-- ============================================================================

-- 1) ตารางเก็บบอร์ดหลัก (JSONB + Optimistic Version Lock)
create table if not exists public.rrc_boards (
  id text primary key,
  data jsonb not null,
  version bigint not null default 1,
  updated_by text not null default 'System',
  last_action text not null default 'สร้างบอร์ดเริ่มต้น',
  updated_at timestamptz not null default now()
);

-- 2) ตารางเก็บรหัสผ่านทีม (PIN) — ล็อก RLS ไม่ให้ฝั่งเว็บอ่านได้โดยตรง
create table if not exists public.rrc_board_secrets (
  board_id text primary key,
  team_pin text not null default ''
);

-- ตั้งรหัสผ่านทีมเริ่มต้น (เปลี่ยน 'RRC2026' เป็นรหัสที่ต้องการ หรือใส่ '' ถ้าไม่ต้องการรหัส)
insert into public.rrc_board_secrets (board_id, team_pin)
values ('main', 'RRC2026')
on conflict (board_id) do nothing;

-- 3) ตารางบันทึกประวัติการแก้ไขล่าสุด (Activity Feed)
create table if not exists public.rrc_board_activity (
  id bigint generated always as identity primary key,
  board_id text not null default 'main',
  actor text not null,
  action text not null,
  created_at timestamptz not null default now()
);

create index if not exists idx_rrc_board_activity_board_created
  on public.rrc_board_activity (board_id, created_at desc);

-- 4) เปิด Row Level Security (RLS)
alter table public.rrc_boards enable row level security;
alter table public.rrc_board_secrets enable row level security;
alter table public.rrc_board_activity enable row level security;

-- อนุญาตให้ทุกคนที่เปิดเว็บ "อ่าน" บอร์ดและประวัติได้แบบ Real-time
drop policy if exists "rrc_boards_public_read" on public.rrc_boards;
create policy "rrc_boards_public_read"
  on public.rrc_boards for select
  using (true);

drop policy if exists "rrc_board_activity_public_read" on public.rrc_board_activity;
create policy "rrc_board_activity_public_read"
  on public.rrc_board_activity for select
  using (true);

-- ห้ามเขียน/ลบตรงจาก Client (ต้องผ่าน RPC save_rrc_board ที่ตรวจ PIN เท่านั้น)
-- และ rrc_board_secrets ไม่มี policy ใดๆ ให้ anon อ่าน/แก้ได้

-- 5) ฟังก์ชัน RPC ตรวจสอบ PIN (สำหรับล็อกอินเข้าโหมดแก้ไข)
create or replace function public.verify_rrc_pin(
  p_board_id text,
  p_pin text
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_expected text;
begin
  select team_pin into v_expected
  from public.rrc_board_secrets
  where board_id = p_board_id;

  if v_expected is null or v_expected = '' then
    return jsonb_build_object('ok', true, 'pinRequired', false);
  end if;

  if coalesce(p_pin, '') = v_expected then
    return jsonb_build_object('ok', true, 'pinRequired', true);
  end if;

  return jsonb_build_object('ok', false, 'pinRequired', true, 'error', 'INVALID_PIN');
end;
$$;

-- 6) ฟังก์ชัน RPC บันทึกบอร์ดแบบปลอดภัย (ตรวจ PIN + Optimistic Version + บันทึก Activity)
create or replace function public.save_rrc_board(
  p_board_id text,
  p_pin text,
  p_data jsonb,
  p_expected_version bigint,
  p_actor text,
  p_action text default 'อัปเดตบอร์ด'
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_expected_pin text;
  v_row public.rrc_boards%rowtype;
  v_new_version bigint;
  v_actor text := left(coalesce(nullif(trim(p_actor), ''), 'Team'), 40);
  v_action text := left(coalesce(nullif(trim(p_action), ''), 'อัปเดตบอร์ด'), 180);
begin
  -- ตรวจ PIN ฝั่ง Server
  select team_pin into v_expected_pin
  from public.rrc_board_secrets
  where board_id = p_board_id;

  if v_expected_pin is not null and v_expected_pin <> '' and coalesce(p_pin, '') <> v_expected_pin then
    return jsonb_build_object('ok', false, 'error', 'INVALID_PIN');
  end if;

  -- ล็อกแถวบอร์ดป้องกันการเขียนชนกัน
  select * into v_row
  from public.rrc_boards
  where id = p_board_id
  for update;

  if not found then
    v_new_version := 1;
    insert into public.rrc_boards (id, data, version, updated_by, last_action, updated_at)
    values (p_board_id, p_data, v_new_version, v_actor, v_action, now());
  else
    if p_expected_version is not null and p_expected_version > 0 and v_row.version <> p_expected_version then
      return jsonb_build_object(
        'ok', false,
        'error', 'VERSION_CONFLICT',
        'version', v_row.version,
        'updated_by', v_row.updated_by,
        'last_action', v_row.last_action,
        'data', v_row.data
      );
    end if;

    v_new_version := v_row.version + 1;
    update public.rrc_boards
    set data = p_data,
        version = v_new_version,
        updated_by = v_actor,
        last_action = v_action,
        updated_at = now()
    where id = p_board_id;
  end if;

  -- บันทึกประวัติการแก้ไข และเก็บเฉพาะ 60 รายการล่าสุด
  insert into public.rrc_board_activity (board_id, actor, action)
  values (p_board_id, v_actor, v_action);

  delete from public.rrc_board_activity
  where board_id = p_board_id
    and id not in (
      select id from public.rrc_board_activity
      where board_id = p_board_id
      order by created_at desc
      limit 60
    );

  return jsonb_build_object(
    'ok', true,
    'version', v_new_version,
    'updated_by', v_actor,
    'last_action', v_action
  );
end;
$$;

grant execute on function public.verify_rrc_pin(text, text) to anon, authenticated;
grant execute on function public.save_rrc_board(text, text, jsonb, bigint, text, text) to anon, authenticated;

-- 7) เปิด Supabase Realtime Replication สำหรับตารางบอร์ดและประวัติ
do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'rrc_boards'
  ) then
    alter publication supabase_realtime add table public.rrc_boards;
  end if;

  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'rrc_board_activity'
  ) then
    alter publication supabase_realtime add table public.rrc_board_activity;
  end if;
end $$;
