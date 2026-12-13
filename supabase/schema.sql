-- Spusť v Supabase: SQL Editor -> New query -> vlož -> Run.
create table if not exists public.attempts (
  id         bigint generated always as identity primary key,
  user_id    uuid not null default auth.uid() references auth.users(id) on delete cascade,
  day        date not null,
  task_key   text not null,
  subject    text not null check (subject in ('math', 'cs')),
  topic      text not null,
  ok         boolean not null,
  created_at timestamptz not null default now(),
  unique (user_id, day, task_key)
);

alter table public.attempts enable row level security;

create policy "vidím jen své odpovědi" on public.attempts
  for select using (auth.uid() = user_id);
create policy "ukládám jen své odpovědi" on public.attempts
  for insert with check (auth.uid() = user_id);
create policy "měním jen své odpovědi" on public.attempts
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
