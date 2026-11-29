-- Jumcart Trade — Supabase schema.
-- Run the whole file in the Supabase SQL Editor.
-- Tables: waitlist (brokers and exporters) and checks (paperwork check log).

create table if not exists waitlist (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  company text,
  email text not null,
  role text not null default 'other',
  corridor text not null default 'ng-gh',
  created_at timestamptz not null default now()
);

create table if not exists checks (
  id uuid primary key default gen_random_uuid(),
  corridor text not null default 'ng-gh',
  hs_code text,
  result jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

-- Indexes for the newest rows first.
create index if not exists waitlist_created_at_idx on waitlist (created_at desc);
create index if not exists checks_created_at_idx on checks (created_at desc);

-- Row Level Security: on, with simple demo policies.
alter table waitlist enable row level security;
alter table checks enable row level security;

-- Anyone may join the waitlist (insert only).
drop policy if exists "Anyone can join the waitlist" on waitlist;
create policy "Anyone can join the waitlist"
  on waitlist for insert
  with check (true);

-- Anyone may log a check (insert only). Reads stay with the service role key.
drop policy if exists "Anyone can log a check" on checks;
create policy "Anyone can log a check"
  on checks for insert
  with check (true);
