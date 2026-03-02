create extension if not exists pgcrypto;

create table if not exists categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  image_url text,
  created_at timestamptz not null default now()
);

create table if not exists products (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  price numeric(10,2) not null,
  description text not null,
  size text not null,
  category_id uuid not null references categories(id) on delete restrict,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists product_images (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references products(id) on delete cascade,
  image_url text not null,
  sort_order int not null default 1
);

create table if not exists hero_slides (
  id uuid primary key default gen_random_uuid(),
  image_url text not null,
  headline text not null,
  subheadline text not null,
  button_text text,
  button_link text,
  is_active boolean not null default true,
  sort_order int not null default 1
);

create table if not exists orders (
  id uuid primary key default gen_random_uuid(),
  order_id text not null unique,
  status text not null,
  name text not null,
  email text not null,
  phone text not null,
  address_line1 text not null,
  address_line2 text,
  city text not null,
  state text not null,
  zip text not null,
  shipping_carrier text,
  shipping_tracking text,
  shipping_notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists order_items (
  id uuid primary key default gen_random_uuid(),
  order_id_fk uuid not null references orders(id) on delete cascade,
  product_id uuid not null references products(id) on delete restrict,
  title_snapshot text not null,
  price_snapshot numeric(10,2) not null
);

create table if not exists contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  message text not null,
  created_at timestamptz not null default now()
);

create or replace function set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

drop trigger if exists trg_orders_updated_at on orders;
create trigger trg_orders_updated_at
before update on orders
for each row
execute function set_updated_at();

alter table categories enable row level security;
alter table products enable row level security;
alter table product_images enable row level security;
alter table hero_slides enable row level security;
alter table orders enable row level security;
alter table order_items enable row level security;
alter table contact_messages enable row level security;

create policy "public read categories" on categories
for select
to anon
using (true);

create policy "public read active products" on products
for select
to anon
using (is_active = true);

create policy "public read product images" on product_images
for select
to anon
using (true);

create policy "public read active hero slides" on hero_slides
for select
to anon
using (is_active = true);

insert into storage.buckets (id, name, public)
values
  ('product-images', 'product-images', true),
  ('category-images', 'category-images', true),
  ('hero-images', 'hero-images', true)
on conflict (id) do nothing;
