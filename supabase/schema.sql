-- Run once in Supabase SQL Editor. Only server service role can access saves.
create table if not exists public.game_saves (
  id text primary key check (id ~ '^[a-f0-9]{64}$'),
  state jsonb not null check (octet_length(state::text) <= 65536),
  updated_at timestamptz not null default now()
);
alter table public.game_saves enable row level security;
revoke all on public.game_saves from anon, authenticated;
grant select, insert, update on public.game_saves to service_role;
