-- Migration 004: Reduce free trial limit from 5 to 2 checks
-- REQUIRES FOUNDER APPROVAL BEFORE RUNNING IN PRODUCTION SUPABASE.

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

  if v_profile.free_used < 2 then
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
