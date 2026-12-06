create table if not exists public.profiles (
  email text primary key,
  free_used int not null default 0,
  paid_checks int not null default 0,
  paid_bought int not null default 0,
  plan text not null default 'free',
  pending_plan text,
  monthly_pass_ends timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.profiles enable row level security;
alter table public.checks add column if not exists email text;
create index if not exists checks_email_idx on public.checks (email);
