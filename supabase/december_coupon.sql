-- CellzTech December 2026 coupon signup update.
-- Apply ONLY in the existing, verified CellzTech Supabase project, never CellzTV.
-- Requires the existing November v2 coupon setup. No tables or rows are replaced.
-- Safe to run again. Preserves emails, existing codes, redeemed status, consent,
-- opt-outs, rate limits, confirmation/unsubscribe links, and one coupon per email.
-- The previous November function definitions remain in november_coupon.sql.
-- December website signup stays unavailable until the readiness marker matches.
begin;

-- Fail early in a project without the existing coupon installation.
do $$ begin
  if to_regclass('public.website_promo_subscribers') is null
     or to_regclass('public.website_promo_consent_events') is null
     or to_regclass('public.website_promo_rate_limits') is null
     or to_regprocedure('public.cellztech_promo_signup_v2(text,text,uuid,text,text,boolean)') is null
     or to_regprocedure('public.cellztech_promo_preference(uuid,text,uuid)') is null
     or to_regprocedure('public.cellztech_promo_redeem(uuid)') is null then
    raise exception 'Existing CellzTech November v2 coupon setup is required. Verify the project before proceeding.';
  end if;
end $$;

create or replace function public.cellztech_promo_signup_v2(p_email text,p_language text,p_request_id uuid,p_consent_version text,p_consent_text text,p_marketing_opt_in boolean default false) returns jsonb
language plpgsql security invoker set search_path = '' as $$
declare r public.website_promo_subscribers%rowtype; v_new boolean := false; v_send boolean := false; v_replay boolean := false; v_can_send boolean;
begin
  if now() < timestamptz '2026-12-01 00:00:00 America/Chicago' or now() >= timestamptz '2027-01-01 00:00:00 America/Chicago' then
    raise exception 'campaign_closed';
  end if;
  if p_email is null or p_email <> lower(btrim(p_email)) or length(p_email) not between 3 and 254
     or p_language is null or p_language not in ('en','pl','es','uk') or p_request_id is null or p_marketing_opt_in is null
     or p_consent_version is null or p_consent_text is null or p_consent_version <> '2026-11-v2' or length(p_consent_text) not between 10 and 2000 then
    raise exception 'invalid_signup';
  end if;
  perform pg_advisory_xact_lock(hashtextextended(p_email,0));
  select * into r from public.website_promo_subscribers where email = p_email for update;
  if not found then
    insert into public.website_promo_subscribers(email,language,consent_version,consent_text,signup_request_id,coupon_code,last_email_attempt_at,campaign_id,coupon_terms_version,source,marketing_opt_in)
      values(p_email,p_language,p_consent_version,p_consent_text,p_request_id,'DEC10-' || upper(substr(replace(gen_random_uuid()::text,'-',''),1,12)),now(),'repair-email-2026-12','2026-12-v1','december-repair-offer',p_marketing_opt_in) returning * into r;
    v_new := true; v_send := true;
    insert into public.website_promo_consent_events(subscriber_id,event,consent_version,consent_text) values(r.id,'signup',p_consent_version,p_consent_text);
  else
    v_replay := r.signup_request_id = p_request_id;
    v_can_send := r.last_email_attempt_at is null or r.last_email_attempt_at < now() - interval '24 hours'
      or (r.email_status in ('failed','not_configured') and r.last_email_attempt_at < now() - interval '5 minutes');
    -- Only a NEW explicit opt-in may restart marketing. An unchecked box never
    -- changes existing preferences or invalidates existing coupons.
    if p_marketing_opt_in and not v_replay and (not r.marketing_opt_in or r.status='unsubscribed') then
      update public.website_promo_subscribers set status='pending',marketing_opt_in=true,language=p_language,
        consent_at=now(),consent_version=p_consent_version,consent_text=p_consent_text,consent_nonce=gen_random_uuid(),
        last_email_attempt_at=now(),email_status='not_sent',updated_at=now()
        where id=r.id returning * into r;
      v_send := true;
      insert into public.website_promo_consent_events(subscriber_id,event,consent_version,consent_text) values(r.id,'signup',p_consent_version,p_consent_text);
    elsif not v_replay and v_can_send then
      update public.website_promo_subscribers set last_email_attempt_at=now(),email_status='not_sent',updated_at=now() where id=r.id returning * into r;
      v_send := true;
    end if;
  end if;
  return jsonb_build_object('record',to_jsonb(r),'isNew',v_new,'isReplay',v_replay,'shouldSend',v_send);
end; $$;

-- Keep the v2 schema/consent contract; the new fields prove the signup calendar
-- and issuing campaign were updated in the same transaction as the function.
create or replace function public.cellztech_promo_ready() returns jsonb
language sql security invoker set search_path = '' as $$
  select jsonb_build_object(
    'schemaVersion','2026-11-v2',
    'campaignId','repair-email-2026-12',
    'signupStart','2026-12-01T00:00:00-06:00',
    'signupEnd','2027-01-01T00:00:00-06:00',
    'ready',
    to_regclass('public.website_promo_subscribers') is not null and
    to_regclass('public.website_promo_consent_events') is not null and
    to_regclass('public.website_promo_rate_limits') is not null
  );
$$;

-- These remain server-only functions. Never grant browser access to coupons.
revoke all on function public.cellztech_promo_ready() from public,anon,authenticated;
revoke all on function public.cellztech_promo_signup_v2(text,text,uuid,text,text,boolean) from public,anon,authenticated;
grant execute on function public.cellztech_promo_ready() to service_role;
grant execute on function public.cellztech_promo_signup_v2(text,text,uuid,text,text,boolean) to service_role;
notify pgrst,'reload schema';
commit;

-- Read-only confirmation; no customer record or email is created by this check.
select public.cellztech_promo_ready() as december_coupon_setup;
