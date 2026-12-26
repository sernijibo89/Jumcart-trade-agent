-- Migration 002: Secure Report Sharing
-- Approved by founder with explicit execute restriction and pg_cron schedule.
--
-- Purpose:
--   Replace stateless ?d=<base64url> report URLs with server-stored
--   immutable report snapshots accessed via 256-bit random opaque tokens.
--   Only SHA-256(token) is stored; raw tokens are never persisted.
--   Expired links stop resolving immediately at expires_at, while physical
--   deletion runs after a 24-hour operational grace period.

create table if not exists public.shared_reports (
  id uuid primary key default gen_random_uuid(),
  check_id uuid references public.checks(id) on delete set null,
  token_hash text not null unique,
  owner_email text not null,
  report_snapshot jsonb not null,
  expires_at timestamptz not null,
  revoked_at timestamptz,
  view_count integer not null default 0,
  last_viewed_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists shared_reports_owner_email_idx
  on public.shared_reports (owner_email, created_at desc);

create index if not exists shared_reports_expires_at_idx
  on public.shared_reports (expires_at);

alter table public.shared_reports enable row level security;
-- No public/anon RLS policies: all reads and writes go through Next.js
-- server routes using the Supabase service_role key.

-- Deletes expired report snapshots after a 24-hour grace period.
-- Links become unusable immediately at expires_at; this function only
-- cleans up the persisted snapshot 24 hours later.
create or replace function public.cleanup_expired_shared_reports()
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare
  deleted_count integer;
begin
  delete from public.shared_reports
  where expires_at < now() - interval '24 hours';
  get diagnostics deleted_count = row_count;
  return deleted_count;
end;
$$;

-- Restrict function execution to service_role only (and database owner/pg_cron).
revoke all on function public.cleanup_expired_shared_reports() from public, anon, authenticated;
grant execute on function public.cleanup_expired_shared_reports() to service_role;

-- Schedule daily cleanup at 03:00 UTC via Supabase pg_cron.
create extension if not exists pg_cron;

select cron.schedule(
  'cleanup-expired-shared-reports',
  '0 3 * * *',
  $$select public.cleanup_expired_shared_reports();$$
);
