-- ============================================================================
-- GlassBoard — Production Multi-User Supabase Schema
-- Auth + Multi-Board + Invite Codes + Member Roles + Custom Themes + Realtime
-- วิธีใช้: คัดลอกทั้งหมดไปวางใน Supabase → SQL Editor แล้วกด Run ครั้งเดียว
-- ============================================================================

-- 1) โปรไฟล์ผู้ใช้ (ผูกกับ auth.users)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null,
  role_tag text not null default 'Member',
  avatar_emoji text not null default '✨',
  avatar_color text not null default '#007aff',
  created_at timestamptz not null default now()
);

-- 2) ตารางบอร์ดทั้งหมด
create table if not exists public.app_boards (
  id text primary key,
  title text not null,
  subtitle text not null default '',
  icon text not null default '📌',
  invite_code text unique not null,
  theme_id text not null default 'liquid-aurora',
  use_role_tabs boolean not null default true,
  owner_id uuid references auth.users(id) on delete set null,
  data jsonb not null,
  version bigint not null default 1,
  updated_by text not null default 'System',
  last_action text not null default 'สร้างบอร์ด',
  updated_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

-- 3) ตารางสมาชิกในแต่ละบอร์ด (owner / editor / viewer)
create table if not exists public.app_board_members (
  board_id text not null references public.app_boards(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null default 'editor' check (role in ('owner', 'editor', 'viewer')),
  display_name text not null default 'Member',
  avatar_emoji text not null default '✨',
  avatar_color text not null default '#007aff',
  role_tag text not null default 'Member',
  joined_at timestamptz not null default now(),
  primary key (board_id, user_id)
);

-- เพิ่มคอลัมน์ avatar_color กรณีรันทับตารางเก่า
alter table public.app_board_members
  add column if not exists avatar_color text not null default '#007aff';

-- 4) ประวัติการอัปเดตแยกตามบอร์ด
create table if not exists public.app_board_activity (
  id bigint generated always as identity primary key,
  board_id text not null references public.app_boards(id) on delete cascade,
  actor text not null,
  action text not null,
  created_at timestamptz not null default now()
);

create index if not exists idx_app_board_activity_board_created
  on public.app_board_activity (board_id, created_at desc);

-- 5) ธีมที่ผู้ใช้สร้างเอง (Custom Themes)
create table if not exists public.app_custom_themes (
  id text primary key,
  owner_id uuid references auth.users(id) on delete cascade,
  owner_name text not null default 'User',
  name text not null,
  config jsonb not null,
  is_shared boolean not null default false,
  created_at timestamptz not null default now()
);

-- ============================================================================
-- Row Level Security (RLS)
-- ============================================================================
alter table public.profiles enable row level security;
alter table public.app_boards enable row level security;
alter table public.app_board_members enable row level security;
alter table public.app_board_activity enable row level security;
alter table public.app_custom_themes enable row level security;

create or replace function public.is_board_member(p_board_id text)
returns boolean
language sql
security definer
stable
set search_path = public
as $$
  select exists (
    select 1 from public.app_board_members
    where board_id = p_board_id and user_id = auth.uid()
  );
$$;

-- Profiles
drop policy if exists "profiles_read_auth" on public.profiles;
create policy "profiles_read_auth" on public.profiles
  for select to authenticated using (true);

drop policy if exists "profiles_upsert_own" on public.profiles;
create policy "profiles_upsert_own" on public.profiles
  for all to authenticated using (id = auth.uid()) with check (id = auth.uid());

-- Boards (อ่านได้เฉพาะสมาชิกของบอร์ดนั้นเท่านั้น!)
drop policy if exists "app_boards_select_member" on public.app_boards;
create policy "app_boards_select_member" on public.app_boards
  for select to authenticated using (public.is_board_member(id));

drop policy if exists "app_boards_delete_owner" on public.app_boards;
create policy "app_boards_delete_owner" on public.app_boards
  for delete to authenticated using (owner_id = auth.uid());

-- Board members
drop policy if exists "app_board_members_select" on public.app_board_members;
create policy "app_board_members_select" on public.app_board_members
  for select to authenticated using (public.is_board_member(board_id));

drop policy if exists "app_board_members_manage_owner" on public.app_board_members;
create policy "app_board_members_manage_owner" on public.app_board_members
  for delete to authenticated using (
    user_id = auth.uid()
    or exists (
      select 1 from public.app_boards b
      where b.id = board_id and b.owner_id = auth.uid()
    )
  );

-- Activity
drop policy if exists "app_board_activity_select" on public.app_board_activity;
create policy "app_board_activity_select" on public.app_board_activity
  for select to authenticated using (public.is_board_member(board_id));

-- Custom themes (เห็นธีมตัวเองและธีมสาธารณะ)
drop policy if exists "app_custom_themes_select" on public.app_custom_themes;
create policy "app_custom_themes_select" on public.app_custom_themes
  for select to authenticated using (owner_id = auth.uid() or is_shared = true);

drop policy if exists "app_custom_themes_write_own" on public.app_custom_themes;
create policy "app_custom_themes_write_own" on public.app_custom_themes
  for all to authenticated using (owner_id = auth.uid()) with check (owner_id = auth.uid());

-- ============================================================================
-- RPC Functions (SECURITY DEFINER)
-- ============================================================================

create or replace function public.create_app_board(
  p_id text,
  p_title text,
  p_subtitle text,
  p_icon text,
  p_invite_code text,
  p_theme_id text,
  p_use_role_tabs boolean,
  p_data jsonb,
  p_display_name text,
  p_avatar_emoji text,
  p_role_tag text,
  p_avatar_color text default '#007aff'
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
begin
  if v_uid is null then
    return jsonb_build_object('ok', false, 'error', 'UNAUTHENTICATED');
  end if;

  insert into public.app_boards (
    id, title, subtitle, icon, invite_code, theme_id, use_role_tabs,
    owner_id, data, version, updated_by, last_action
  ) values (
    p_id, left(trim(p_title), 80), left(coalesce(p_subtitle, ''), 160), coalesce(p_icon, '📌'),
    upper(trim(p_invite_code)), coalesce(p_theme_id, 'liquid-aurora'),
    coalesce(p_use_role_tabs, true), v_uid, p_data, 1,
    coalesce(p_display_name, 'Member'), 'สร้างบอร์ดใหม่'
  )
  on conflict (id) do nothing;

  insert into public.app_board_members (board_id, user_id, role, display_name, avatar_emoji, avatar_color, role_tag)
  values (p_id, v_uid, 'owner', coalesce(p_display_name, 'Member'), coalesce(p_avatar_emoji, '✨'), coalesce(p_avatar_color, '#007aff'), coalesce(p_role_tag, 'Owner'))
  on conflict (board_id, user_id) do nothing;

  insert into public.app_board_activity (board_id, actor, action)
  values (p_id, coalesce(p_display_name, 'Member'), 'สร้างบอร์ด "' || left(p_title, 80) || '"');

  return jsonb_build_object('ok', true, 'id', p_id, 'version', 1);
end;
$$;

create or replace function public.join_board_by_code(
  p_invite_code text,
  p_display_name text,
  p_avatar_emoji text,
  p_role_tag text,
  p_avatar_color text default '#007aff'
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_board public.app_boards%rowtype;
begin
  if v_uid is null then
    return jsonb_build_object('ok', false, 'error', 'UNAUTHENTICATED');
  end if;

  select * into v_board
  from public.app_boards
  where upper(invite_code) = upper(trim(p_invite_code));

  if not found then
    return jsonb_build_object('ok', false, 'error', 'BOARD_NOT_FOUND');
  end if;

  insert into public.app_board_members (board_id, user_id, role, display_name, avatar_emoji, avatar_color, role_tag)
  values (v_board.id, v_uid, 'editor', coalesce(p_display_name, 'Member'), coalesce(p_avatar_emoji, '✨'), coalesce(p_avatar_color, '#007aff'), coalesce(p_role_tag, 'Member'))
  on conflict (board_id, user_id) do update
  set display_name = excluded.display_name,
      avatar_emoji = excluded.avatar_emoji,
      avatar_color = excluded.avatar_color,
      role_tag = excluded.role_tag;

  insert into public.app_board_activity (board_id, actor, action)
  values (v_board.id, coalesce(p_display_name, 'Member'), 'เข้าร่วมบอร์ดด้วยรหัสเชิญ');

  return jsonb_build_object('ok', true, 'board_id', v_board.id, 'title', v_board.title);
end;
$$;

create or replace function public.update_board_member_role(
  p_board_id text,
  p_target_user_id uuid,
  p_new_role text
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_owner uuid;
begin
  if v_uid is null then
    return jsonb_build_object('ok', false, 'error', 'UNAUTHENTICATED');
  end if;

  select owner_id into v_owner from public.app_boards where id = p_board_id;
  if v_owner is null or v_owner <> v_uid then
    return jsonb_build_object('ok', false, 'error', 'OWNER_ONLY');
  end if;

  if p_new_role not in ('editor', 'viewer') then
    return jsonb_build_object('ok', false, 'error', 'INVALID_ROLE');
  end if;

  if p_target_user_id = v_owner then
    return jsonb_build_object('ok', false, 'error', 'CANNOT_DEMOTE_OWNER');
  end if;

  update public.app_board_members
  set role = p_new_role
  where board_id = p_board_id and user_id = p_target_user_id;

  return jsonb_build_object('ok', true);
end;
$$;

create or replace function public.save_app_board(
  p_board_id text,
  p_title text,
  p_subtitle text,
  p_icon text,
  p_theme_id text,
  p_use_role_tabs boolean,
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
  v_uid uuid := auth.uid();
  v_role text;
  v_row public.app_boards%rowtype;
  v_new_ver bigint;
  v_actor text := left(coalesce(nullif(trim(p_actor), ''), 'Member'), 40);
  v_action text := left(coalesce(nullif(trim(p_action), ''), 'อัปเดตบอร์ด'), 180);
begin
  if v_uid is null then
    return jsonb_build_object('ok', false, 'error', 'UNAUTHENTICATED');
  end if;

  select role into v_role
  from public.app_board_members
  where board_id = p_board_id and user_id = v_uid;

  if v_role is null or v_role = 'viewer' then
    return jsonb_build_object('ok', false, 'error', 'FORBIDDEN');
  end if;

  select * into v_row
  from public.app_boards
  where id = p_board_id
  for update;

  if not found then
    return jsonb_build_object('ok', false, 'error', 'NOT_FOUND');
  end if;

  if p_expected_version is not null and p_expected_version > 0 and v_row.version <> p_expected_version then
    return jsonb_build_object(
      'ok', false,
      'error', 'VERSION_CONFLICT',
      'version', v_row.version,
      'updated_by', v_row.updated_by,
      'last_action', v_row.last_action,
      'board', row_to_json(v_row)::jsonb
    );
  end if;

  v_new_ver := v_row.version + 1;

  update public.app_boards
  set title = coalesce(nullif(p_title, ''), title),
      subtitle = coalesce(p_subtitle, subtitle),
      icon = coalesce(nullif(p_icon, ''), icon),
      theme_id = coalesce(nullif(p_theme_id, ''), theme_id),
      use_role_tabs = coalesce(p_use_role_tabs, use_role_tabs),
      data = p_data,
      version = v_new_ver,
      updated_by = v_actor,
      last_action = v_action,
      updated_at = now()
  where id = p_board_id;

  insert into public.app_board_activity (board_id, actor, action)
  values (p_board_id, v_actor, v_action);

  delete from public.app_board_activity
  where board_id = p_board_id
    and id not in (
      select id from public.app_board_activity
      where board_id = p_board_id
      order by created_at desc
      limit 60
    );

  return jsonb_build_object('ok', true, 'version', v_new_ver);
end;
$$;

create or replace function public.update_my_profile(
  p_display_name text,
  p_role_tag text,
  p_avatar_emoji text,
  p_avatar_color text
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_name text := left(coalesce(nullif(trim(p_display_name), ''), 'Member'), 40);
  v_role_tag text := left(coalesce(nullif(trim(p_role_tag), ''), 'Member'), 32);
  v_emoji text := left(coalesce(nullif(trim(p_avatar_emoji), ''), '✨'), 8);
  v_color text := left(coalesce(nullif(trim(p_avatar_color), ''), '#007aff'), 24);
begin
  if v_uid is null then
    return jsonb_build_object('ok', false, 'error', 'UNAUTHENTICATED');
  end if;

  insert into public.profiles (id, display_name, role_tag, avatar_emoji, avatar_color)
  values (v_uid, v_name, v_role_tag, v_emoji, v_color)
  on conflict (id) do update
  set display_name = excluded.display_name,
      role_tag = excluded.role_tag,
      avatar_emoji = excluded.avatar_emoji,
      avatar_color = excluded.avatar_color;

  -- Propagate updated profile identity to all shared boards without touching role
  update public.app_board_members
  set display_name = v_name,
      role_tag = v_role_tag,
      avatar_emoji = v_emoji,
      avatar_color = v_color
  where user_id = v_uid;

  return jsonb_build_object('ok', true);
end;
$$;

grant execute on function public.create_app_board(text, text, text, text, text, text, boolean, jsonb, text, text, text, text) to authenticated;
grant execute on function public.join_board_by_code(text, text, text, text, text) to authenticated;
grant execute on function public.update_board_member_role(text, uuid, text) to authenticated;
grant execute on function public.save_app_board(text, text, text, text, text, boolean, jsonb, bigint, text, text) to authenticated;
grant execute on function public.update_my_profile(text, text, text, text) to authenticated;

-- เปิด Supabase Realtime
do $$
declare
  tbl text;
begin
  foreach tbl in array array['app_boards', 'app_board_members', 'app_board_activity', 'app_custom_themes'] loop
    if not exists (
      select 1 from pg_publication_tables
      where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = tbl
    ) then
      execute format('alter publication supabase_realtime add table public.%I', tbl);
    end if;
  end loop;
end $$;
