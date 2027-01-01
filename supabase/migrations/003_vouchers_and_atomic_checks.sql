-- Migration 003: Single-Use Vouchers & Atomic Check Consumption
-- REQUIRES FOUNDER APPROVAL BEFORE RUNNING IN PRODUCTION SUPABASE.

create table if not exists public.vouchers (
  id uuid primary key default gen_random_uuid(),
  code_hash text not null unique,
  code_prefix text not null,
  code_encrypted text,
  plan text not null check (plan in ('single', 'pack', 'broker', 'broker-monthly')),
  checks_total integer not null default 0,
  buyer_email text,
  created_by text not null default 'admin',
  redeemed_by text,
  redeemed_at timestamptz,
  expires_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists vouchers_created_at_idx
  on public.vouchers (created_at desc);

create index if not exists vouchers_buyer_email_idx
  on public.vouchers (buyer_email)
  where buyer_email is not null;

alter table public.vouchers enable row level security;
-- No public/anon RLS policies: all reads/writes go through Next.js server routes using service_role.

-- Atomic check consumption to prevent concurrent quota bypass.
create or replace function public.consume_check_atomic(p_email text)
returns setof public.profiles
language plpgsql
security definer
set search_path = public
as $$
declare
  v_profile public.profiles%rowtype;
  v_email text := lower(trim(p_email));
begin
  insert into public.profiles (email)
  values (v_email)
  on conflict (email) do nothing;

  select * into v_profile
  from public.profiles
  where email = v_email
  for update;

  if v_profile.plan = 'broker' then
    return next v_profile;
    return;
  end if;

  if v_profile.plan = 'broker-monthly'
     and v_profile.monthly_pass_ends is not null
     and v_profile.monthly_pass_ends > now() then
    return next v_profile;
    return;
  end if;

  if v_profile.free_used < 5 then
    update public.profiles
    set free_used = v_profile.free_used + 1,
        updated_at = now()
    where email = v_email
    returning * into v_profile;
    return next v_profile;
    return;
  end if;

  if v_profile.paid_checks > 0 then
    update public.profiles
    set paid_checks = v_profile.paid_checks - 1,
        updated_at = now()
    where email = v_email
    returning * into v_profile;
    return next v_profile;
    return;
  end if;

  return;
end;
$$;

revoke all on function public.consume_check_atomic(text) from public, anon, authenticated;
grant execute on function public.consume_check_atomic(text) to service_role;
