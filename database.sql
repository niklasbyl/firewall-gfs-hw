create table if not exists public.academy_state (id text primary key, data jsonb not null);
alter table public.academy_state enable row level security;
revoke all on public.academy_state from anon, authenticated;
