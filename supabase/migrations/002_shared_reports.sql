-- Migration 002: Secure Report Sharing
-- REQUIRES FOUNDER APPROVAL BEFORE RUNNING IN PRODUCTION SUPABASE.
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
