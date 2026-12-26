-- =============================================================================
-- CineVault: Personal Movie, Web Series, TV Show & Anime Tracker
-- Run this SQL in your Supabase Dashboard -> SQL Editor -> New Query
-- =============================================================================

-- Enable pgcrypto for gen_random_uuid() if not already enabled
create extension if not exists pgcrypto;

-- 1. Media Items Table
create table if not exists public.media_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,

  -- TMDB identity (used for strict duplicate prevention)
  tmdb_id integer not null,
  tmdb_media_type text not null check (tmdb_media_type in ('movie', 'tv')),

  -- Categorisation
  content_type text not null check (content_type in ('movie', 'web_series', 'tv_show', 'anime')),

  -- Metadata cached from TMDB
  title text not null,
  original_title text,
  overview text,
  poster_path text,
  backdrop_path text,
  release_year integer,
  release_date text,
  original_language text,
  runtime integer, -- minutes (movie runtime or average episode runtime)
  genres jsonb not null default '[]'::jsonb,
  networks jsonb not null default '[]'::jsonb,
  vote_average numeric(4,2),

  -- Watch Tracking
  status text not null default 'want_to_watch' check (
    status in ('want_to_watch', 'watched', 'watching', 'on_hold', 'dropped')
  ),
  is_favorite boolean not null default false,
  personal_rating numeric(3,1) check (personal_rating is null or (personal_rating >= 0 and personal_rating <= 10)),
  personal_notes text,
  watched_date date,

  -- TV / Web Series / Anime Season & Episode Tracking
  total_seasons integer not null default 0,
  total_episodes integer not null default 0,
  seasons_data jsonb not null default '[]'::jsonb,
  seasons_watched integer not null default 0,
  episodes_watched integer not null default 0,

  -- Timestamps
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),

  -- STRICT DUPLICATE PREVENTION:
  -- A single user can never add the same TMDB movie or series twice.
  constraint unique_user_tmdb_item unique (user_id, tmdb_id, tmdb_media_type)
);

-- 2. Helpful Indexes for fast filtering & sorting
create index if not exists idx_media_items_user_status on public.media_items(user_id, status);
create index if not exists idx_media_items_user_content_type on public.media_items(user_id, content_type);
create index if not exists idx_media_items_user_tmdb on public.media_items(user_id, tmdb_id);
create index if not exists idx_media_items_user_favorite on public.media_items(user_id, is_favorite) where is_favorite = true;
create index if not exists idx_media_items_user_watched_date on public.media_items(user_id, watched_date desc nulls last);
create index if not exists idx_media_items_user_created_at on public.media_items(user_id, created_at desc);

-- 3. Automatic updated_at Trigger
create or replace function public.handle_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

drop trigger if exists set_media_items_updated_at on public.media_items;
create trigger set_media_items_updated_at
  before update on public.media_items
  for each row
  execute function public.handle_updated_at();

-- 4. Row Level Security (RLS) - Keeps every user's collection private
alter table public.media_items enable row level security;

drop policy if exists "Users can view their own media items" on public.media_items;
create policy "Users can view their own media items"
  on public.media_items for select
  using (auth.uid() = user_id);

drop policy if exists "Users can insert their own media items" on public.media_items;
create policy "Users can insert their own media items"
  on public.media_items for insert
  with check (auth.uid() = user_id);

drop policy if exists "Users can update their own media items" on public.media_items;
create policy "Users can update their own media items"
  on public.media_items for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Users can delete their own media items" on public.media_items;
create policy "Users can delete their own media items"
  on public.media_items for delete
  using (auth.uid() = user_id);
