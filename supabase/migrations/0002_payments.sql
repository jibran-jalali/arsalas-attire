create table if not exists payment_settings (
  id uuid primary key default gen_random_uuid(),
  provider text not null,
  account_name text,
  account_number text not null,
  instructions text,
  is_active boolean not null default true,
  sort_order int not null default 1,
  created_at timestamptz not null default now()
);

alter table orders
  add column if not exists payment_screenshot_url text,
  add column if not exists payment_marked_at timestamptz;

alter table payment_settings enable row level security;

create policy "public read active payment settings" on payment_settings
for select
to anon
using (is_active = true);

insert into storage.buckets (id, name, public)
values ('payment-proofs', 'payment-proofs', true)
on conflict (id) do nothing;
