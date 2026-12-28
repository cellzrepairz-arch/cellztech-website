-- Authentication data stays server-only. No phone numbers, SMS codes or raw session cookies.
begin;
create table if not exists public.website_shop_access (
  token_hash text primary key check (token_hash ~ '^[a-f0-9]{64}$'),
  kind text not null check (kind in ('check','session')),
  customer_id text not null check (customer_id ~ '^[1-9][0-9]{0,17}$'),
  phone_tag text not null check (phone_tag ~ '^[a-f0-9]{64}$'),
  verification_sid text not null check (verification_sid ~ '^VE[0-9a-fA-F]{32}$'),
  expires_at timestamptz not null
);
create index if not exists ct_access_expiry on public.website_shop_access(expires_at);
create unique index if not exists ct_one_session_per_verification on public.website_shop_access(verification_sid)
  where kind='session';
create table if not exists public.website_shop_limits (
  kind text not null check (kind in ('send','check')),
  source_tag text not null,
  target_tag text not null,
  at_time timestamptz not null default now()
);
create index if not exists ct_shop_limits_time on public.website_shop_limits(at_time);
alter table public.website_shop_access enable row level security;
alter table public.website_shop_limits enable row level security;
revoke all on public.website_shop_access, public.website_shop_limits from public, anon, authenticated;
grant select, insert, delete on public.website_shop_access, public.website_shop_limits to service_role;

-- Sliding windows shared across every server instance. Serialize checks and the
-- subsequent insert so parallel requests cannot bypass the SMS budget.
create or replace function public.ct_shop_allow(p_kind text,p_address text,p_target text)
returns boolean language plpgsql security invoker set search_path='' as $$
declare
  all_day int;
  recent int;
  by_ip int;
  by_phone int;
  last_attempt timestamptz;
begin
  if p_kind not in ('send','check') or p_address !~ '^[a-f0-9]{64}$' or p_target !~ '^[a-f0-9]{64}$'
    or p_kind is null or p_address is null or p_target is null then return false; end if;
  perform pg_advisory_xact_lock(1277751);
  delete from public.website_shop_access where expires_at<=now();
  delete from public.website_shop_limits where at_time<=now()-interval '1 day';
  select count(*),count(*) filter(where at_time>now()-interval '1 minute'),
    count(*) filter(where source_tag=p_address and at_time>now()-interval '15 minutes'),
    count(*) filter(where target_tag=p_target and at_time>now()-interval '15 minutes'),
    max(at_time) filter(where target_tag=p_target)
  into all_day,recent,by_ip,by_phone,last_attempt
  from public.website_shop_limits where kind=p_kind;
  if p_kind='send' and (all_day>=100 or recent>=8 or by_ip>=10 or by_phone>=3 or last_attempt>now()-interval '60 seconds')
    then return false; end if;
  if p_kind='check' and (all_day>=500 or recent>=30 or by_ip>=20 or by_phone>=5)
    then return false; end if;
  insert into public.website_shop_limits(kind,source_tag,target_tag) values(p_kind,p_address,p_target);
  return true;
end;
$$;
revoke all on function public.ct_shop_allow(text,text,text) from public,anon,authenticated;
grant execute on function public.ct_shop_allow(text,text,text) to service_role;
commit;
