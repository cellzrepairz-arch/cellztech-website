-- Pickup inquiries only. The shop verifies each item in RepairDesk before confirming.
create table if not exists public.website_pickup_requests (
  id uuid primary key,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  customer_name text not null check (char_length(customer_name) between 1 and 60),
  customer_phone text not null check (customer_phone ~ '^[0-9]{10}$'),
  language text not null check (language in ('en','pl','es','uk')),
  lines jsonb not null check (jsonb_typeof(lines)='array' and jsonb_array_length(lines) between 1 and 9),
  subtotal_cents integer not null check (subtotal_cents>0),
  status text not null default 'pending' check (status in ('pending','confirmed','cancelled','collected'))
);
alter table public.website_pickup_requests enable row level security;
revoke all on public.website_pickup_requests from public, anon, authenticated;
grant select, insert, update on public.website_pickup_requests to service_role;
create index if not exists pickup_open on public.website_pickup_requests(created_at)
  where status in ('pending','confirmed');
