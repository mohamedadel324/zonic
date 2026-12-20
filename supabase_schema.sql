-- =====================================================
-- ZONIC Supabase Schema (Auth + Library Sync + Artist Minutes + Versioned Tuning Control)
-- Run this in Supabase -> SQL Editor -> New Query
-- =====================================================

-- 1. User Profiles (with protected is_pro flag)
create table if not exists public.user_profiles (
    id uuid primary key references auth.users(id) on delete cascade,
    email text,
    display_name text,
    avatar_url text,
    is_pro boolean not null default false,
    updated_at timestamptz default now()
);

alter table public.user_profiles add column if not exists is_pro boolean not null default false;
alter table public.user_profiles enable row level security;

drop policy if exists "Users manage own profile" on public.user_profiles;
create policy "Users manage own profile" on public.user_profiles
    for all using (auth.uid() = id) with check (auth.uid() = id);

-- Prevent users from escalating their own is_pro flag via client API
create or replace function public.protect_user_profile_pro()
returns trigger
language plpgsql
security definer
as $$
begin
    if auth.role() <> 'service_role' then
        if tg_op = 'INSERT' then
            new.is_pro := false;
        elsif tg_op = 'UPDATE' then
            new.is_pro := old.is_pro;
        end if;
    end if;
    return new;
end;
$$;

drop trigger if exists trg_protect_user_profile_pro on public.user_profiles;
create trigger trg_protect_user_profile_pro
    before insert or update on public.user_profiles
    for each row execute function public.protect_user_profile_pro();

-- 2. Remote Version & Feature Control (Business-Critical Tuning Switch)
create table if not exists public.app_config (
    version_code integer primary key,
    tuning_enabled boolean not null default false,
    min_supported_version integer not null default 4,
    notice_message text default 'Audio Tuning is disabled for this version.',
    updated_at timestamptz default now()
);

alter table public.app_config enable row level security;
drop policy if exists "Authenticated users read app_config" on public.app_config;
create policy "Authenticated users read app_config" on public.app_config
    for select using (auth.role() = 'authenticated');

-- Default row for version 4 (flip tuning_enabled = true/false anytime in Table Editor)
insert into public.app_config (version_code, tuning_enabled, min_supported_version, notice_message)
values (4, false, 4, 'DSP Tuning is currently disabled for this release.')
on conflict (version_code) do nothing;

-- Server-authoritative entitlement check
create or replace function public.get_zonic_entitlements(client_version integer)
returns jsonb
language plpgsql
security definer
as $$
declare
    cfg record;
    user_pro boolean := false;
    ver_ok boolean := false;
    tuning_ok boolean := false;
    msg text := '';
begin
    if auth.uid() is null then
        return jsonb_build_object(
            'authenticated', false,
            'version_ok', false,
            'tuning_allowed', false,
            'is_pro', false,
            'message', 'Sign in required.'
        );
    end if;

    select * into cfg from public.app_config where version_code = client_version limit 1;
    if not found then
        select * into cfg from public.app_config order by version_code desc limit 1;
    end if;

    select coalesce(is_pro, false) into user_pro from public.user_profiles where id = auth.uid();

    if cfg is not null then
        ver_ok := (client_version >= cfg.min_supported_version);
        tuning_ok := ver_ok and (cfg.tuning_enabled or user_pro);
        msg := coalesce(cfg.notice_message, '');
    end if;

    return jsonb_build_object(
        'authenticated', true,
        'version_ok', ver_ok,
        'tuning_allowed', tuning_ok,
        'is_pro', user_pro,
        'min_version', coalesce(cfg.min_supported_version, 4),
        'message', msg
    );
end;
$$;

-- 3. Unified Fast Library State (single-row sync for instant load)
create table if not exists public.user_library_state (
    user_id uuid primary key references auth.users(id) on delete cascade,
    liked_songs jsonb not null default '[]'::jsonb,
    playlists jsonb not null default '[]'::jsonb,
    fav_artists jsonb not null default '[]'::jsonb,
    fav_albums jsonb not null default '[]'::jsonb,
    listen_history jsonb not null default '[]'::jsonb,
    last_played jsonb,
    updated_at timestamptz default now()
);

alter table public.user_library_state enable row level security;
drop policy if exists "Users manage own library state" on public.user_library_state;
create policy "Users manage own library state" on public.user_library_state
    for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- 4. Artist Listening Minutes (aggregated per user + artist)
create table if not exists public.artist_listening_stats (
    user_id uuid not null references auth.users(id) on delete cascade,
    artist_name text not null,
    minutes_listened numeric(10, 2) not null default 0,
    play_count integer not null default 0,
    last_listened_at timestamptz default now(),
    primary key (user_id, artist_name)
);

alter table public.artist_listening_stats enable row level security;
drop policy if exists "Users manage own artist stats" on public.artist_listening_stats;
create policy "Users manage own artist stats" on public.artist_listening_stats
    for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- 5. Song Listening Log (track-level history)
create table if not exists public.listening_logs (
    id bigint generated always as identity primary key,
    user_id uuid not null references auth.users(id) on delete cascade,
    track_id text not null,
    title text not null,
    artist text not null,
    album text default '',
    thumbnail text default '',
    seconds_listened integer not null default 0,
    played_at timestamptz default now()
);

create index if not exists idx_listening_logs_user_time
    on public.listening_logs (user_id, played_at desc);

alter table public.listening_logs enable row level security;
drop policy if exists "Users manage own listening logs" on public.listening_logs;
create policy "Users manage own listening logs" on public.listening_logs
    for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
