-- ============================================================
-- CHICKEN PASTIL-ANNE — SUPABASE SCHEMA
-- Run this in your Supabase SQL Editor
-- ============================================================

-- EXTENSIONS
create extension if not exists "uuid-ossp";

-- ──────────────────────────────────────────────
-- TABLE: categories
-- ──────────────────────────────────────────────
create table if not exists categories (
  id         uuid primary key default uuid_generate_v4(),
  name       text not null,
  slug       text not null unique,
  icon       text,
  sort_order int  default 0,
  created_at timestamptz default now()
);

-- ──────────────────────────────────────────────
-- TABLE: menu_items
-- ──────────────────────────────────────────────
create table if not exists menu_items (
  id          uuid primary key default uuid_generate_v4(),
  category_id uuid references categories(id) on delete set null,
  name        text    not null,
  description text,
  price       numeric not null check (price >= 0),
  emoji       text    default '🍽️',
  image_url   text,
  available   boolean default true,
  bestseller  boolean default false,
  sort_order  int     default 0,
  created_at  timestamptz default now(),
  updated_at  timestamptz default now()
);

-- ──────────────────────────────────────────────
-- TABLE: orders
-- ──────────────────────────────────────────────
create table if not exists orders (
  id           text primary key,        -- ORD-timestamp-xxxx
  customer_name text not null,
  phone        text not null,
  address      text,
  order_type   text not null check (order_type in ('delivery','pickup','dine-in')),
  payment      text not null check (payment in ('gcash','paymaya','cod','cashier')),
  notes        text,
  subtotal     numeric not null default 0,
  delivery_fee numeric not null default 0,
  total        numeric not null default 0,
  status       text not null default 'pending'
               check (status in ('pending','preparing','completed','cancelled')),
  items        jsonb,                   -- snapshot of ordered items
  created_at   timestamptz default now(),
  updated_at   timestamptz default now()
);

-- ──────────────────────────────────────────────
-- ROW LEVEL SECURITY
-- ──────────────────────────────────────────────

-- categories: public read, admin write
alter table categories enable row level security;

create policy "Public can read categories"
  on categories for select
  using (true);

create policy "Admin can manage categories"
  on categories for all
  using (auth.role() = 'authenticated')
  with check (auth.role() = 'authenticated');

-- menu_items: public read, admin write
alter table menu_items enable row level security;

create policy "Public can read menu items"
  on menu_items for select
  using (true);

create policy "Admin can manage menu items"
  on menu_items for all
  using (auth.role() = 'authenticated')
  with check (auth.role() = 'authenticated');

-- orders: anyone can insert, admin can read/update
alter table orders enable row level security;

create policy "Anyone can place an order"
  on orders for insert
  with check (true);

create policy "Admin can view all orders"
  on orders for select
  using (auth.role() = 'authenticated');

create policy "Admin can update order status"
  on orders for update
  using (auth.role() = 'authenticated')
  with check (auth.role() = 'authenticated');

-- ──────────────────────────────────────────────
-- UPDATED_AT TRIGGER
-- ──────────────────────────────────────────────
create or replace function set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger trg_menu_items_updated
  before update on menu_items
  for each row execute function set_updated_at();

create trigger trg_orders_updated
  before update on orders
  for each row execute function set_updated_at();

-- ──────────────────────────────────────────────
-- SEED: CATEGORIES
-- ──────────────────────────────────────────────
insert into categories (name, slug, icon, sort_order) values
  ('Paldo Meal',        'paldo',    '🌟', 1),
  ('May Budget',        'budget',   '💰', 2),
  ('Petsa d Peligro',   'petsa',    '🍳', 3),
  ('Pastil Corner',     'pastil',   '🍚', 4),
  ('Boneless Chicken',  'boneless', '🍗', 5),
  ('Short Order',       'short',    '⚡', 6),
  ('Solo Orders',       'solo',     '🍟', 7)
on conflict (slug) do nothing;

-- ──────────────────────────────────────────────
-- SEED: MENU ITEMS (sample — add rest via admin)
-- ──────────────────────────────────────────────
insert into menu_items (category_id, name, price, emoji, bestseller, description)
select c.id, 'Chicken Silog',  139, '🍗', true,  'Unli rice + softdrinks + soup' from categories c where c.slug = 'paldo'
union all
select c.id, 'Liempo Silog',   139, '🥩', true,  'Unli rice + softdrinks + soup' from categories c where c.slug = 'paldo'
union all
select c.id, 'Bagnet',         139, '🥓', true,  'Unli rice + softdrinks + soup' from categories c where c.slug = 'paldo'
union all
select c.id, 'Beef Sisig',     139, '🍲', true,  'Unli rice + softdrinks + soup' from categories c where c.slug = 'paldo'
union all
select c.id, 'Beef Tapa',      139, '🥩', true,  'Unli rice + softdrinks + soup' from categories c where c.slug = 'paldo'
union all
select c.id, 'Pork Tapa',      139, '🥩', false, 'Unli rice + softdrinks + soup' from categories c where c.slug = 'budget'
union all
select c.id, 'Boneless Chicken - Gravy', 129, '🍗', false, 'Unli rice + softdrinks + soup' from categories c where c.slug = 'boneless';

-- ──────────────────────────────────────────────
-- REALTIME: Enable on orders table
-- ──────────────────────────────────────────────
-- Run in Supabase Dashboard → Database → Replication
-- or via:
begin;
  drop publication if exists supabase_realtime;
  create publication supabase_realtime for table orders, menu_items;
commit;

-- ──────────────────────────────────────────────
-- STORAGE: Create bucket for menu images
-- ──────────────────────────────────────────────
-- Run in Supabase Dashboard → Storage → New Bucket
-- Bucket name: menu-images
-- Public: YES
-- File size limit: 5MB
-- Allowed MIME: image/jpeg, image/png, image/webp

-- ──────────────────────────────────────────────
-- INDEXES (performance)
-- ──────────────────────────────────────────────
create index if not exists idx_menu_items_category on menu_items(category_id);
create index if not exists idx_menu_items_available on menu_items(available);
create index if not exists idx_orders_status on orders(status);
create index if not exists idx_orders_created on orders(created_at desc);
