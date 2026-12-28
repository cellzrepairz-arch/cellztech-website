-- Requests for delivery. Only the server service role may read personal information.
begin;
create table if not exists public.website_shipping_orders (
  id uuid primary key,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  customer_id text not null check (customer_id ~ '^[1-9][0-9]{0,17}$'),
  customer_phone text not null check (customer_phone ~ '^[0-9]{10}$'),
  customer_name text not null check (char_length(customer_name) between 1 and 60),
  language text not null check (language in ('en','pl','es','uk')),
  address jsonb not null check (jsonb_typeof(address)='object' and address ?& array['street','city','state','zip']),
  lines jsonb not null check (jsonb_typeof(lines)='array' and jsonb_array_length(lines) between 1 and 9),
  subtotal_cents integer not null check (subtotal_cents>0),
  status text not null default 'review' check(status in ('review','invoiced','paid','shipped','cancelled')),
  invoice_number text unique,
  shipping_cents integer check(shipping_cents between 0 and 100000),
  tax_cents integer check(tax_cents>=0),
  total_cents integer check(total_cents=subtotal_cents+tax_cents+shipping_cents),
  carrier text check(carrier in ('UPS','USPS','FedEx')),
  tracking text check(tracking ~ '^[0-9A-Z]{8,34}$'),
  check(status in ('review','cancelled') or (invoice_number is not null and shipping_cents is not null and tax_cents is not null and total_cents is not null)),
  check(status<>'shipped' or (tracking is not null and carrier is not null))
);
alter table public.website_shipping_orders enable row level security;
revoke all on public.website_shipping_orders from public,anon,authenticated;
grant select,insert,update on public.website_shipping_orders to service_role;
create index if not exists ct_ship_buyer on public.website_shipping_orders(customer_id,created_at desc);
create index if not exists ct_ship_queue on public.website_shipping_orders(created_at) where status in ('review','invoiced','paid');
commit;
