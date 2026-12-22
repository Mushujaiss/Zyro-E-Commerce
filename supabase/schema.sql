-- E-Commerce Portfolio Schema for PostgreSQL / Supabase
-- Tables: customers, products, orders, order_details
-- Includes RLS policies, payment_method (COD/UPI/CARD/EMI), and Power BI analytics fields.

create extension if not exists "pgcrypto";

-- 1. Customers (supports both Supabase Auth signups and imported CSV customers)
create table if not exists public.customers (
  id uuid primary key default gen_random_uuid(),
  auth_user_id uuid unique references auth.users (id) on delete set null,
  customer_code text unique,
  full_name text not null default '',
  email text not null unique,
  phone text,
  city text,
  state text,
  role text not null default 'customer' check (role in ('customer', 'admin')),
  created_at timestamptz not null default now()
);

create index if not exists idx_customers_auth_user_id on public.customers (auth_user_id);
create index if not exists idx_customers_role on public.customers (role);

alter table public.customers enable row level security;

-- Helper function to check admin role without RLS recursion
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.customers
    where auth_user_id = auth.uid()
      and role = 'admin'
  );
$$;

-- Helper function to get current customer's id
create or replace function public.current_customer_id()
returns uuid
language sql
stable
security definer
set search_path = public
as $$
  select id
  from public.customers
  where auth_user_id = auth.uid()
  limit 1;
$$;

-- Auto-create customer record when a user signs up via Supabase Auth
create or replace function public.handle_new_auth_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.customers (auth_user_id, email, full_name, role)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data ->> 'full_name', split_part(new.email, '@', 1)),
    'customer'
  )
  on conflict (email) do update
    set auth_user_id = excluded.auth_user_id
    where public.customers.auth_user_id is null;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_auth_user();

-- 2. Products
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  product_code text unique,
  name text not null,
  category text not null,
  sub_category text,
  description text default '',
  price numeric(10, 2) not null check (price >= 0),
  stock integer not null default 0 check (stock >= 0),
  image_url text,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_products_category on public.products (category);
create index if not exists idx_products_code on public.products (product_code);

alter table public.products enable row level security;

-- 3. Orders
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_code text unique,
  customer_id uuid references public.customers (id) on delete set null,
  order_date timestamptz not null default now(),
  status text not null default 'Confirmed'
    check (status in ('Pending', 'Confirmed', 'Shipped', 'Delivered', 'Cancelled')),
  payment_method text not null default 'COD'
    check (payment_method in ('COD', 'UPI', 'CARD', 'EMI')),
  payment_status text not null default 'Simulated'
    check (payment_status in ('Pending', 'Simulated', 'Refunded')),
  total_amount numeric(10, 2) not null default 0 check (total_amount >= 0),
  shipping_addr jsonb,
  created_at timestamptz not null default now()
);

create index if not exists idx_orders_customer_id on public.orders (customer_id);
create index if not exists idx_orders_status on public.orders (status);
create index if not exists idx_orders_date on public.orders (order_date desc);

alter table public.orders enable row level security;

-- 4. Order Details
create table if not exists public.order_details (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders (id) on delete cascade,
  product_id uuid references public.products (id) on delete set null,
  quantity integer not null check (quantity > 0),
  unit_price numeric(10, 2) not null check (unit_price >= 0),
  profit numeric(10, 2) not null default 0,
  line_total numeric(10, 2) generated always as (quantity * unit_price) stored
);

create index if not exists idx_order_details_order_id on public.order_details (order_id);
create index if not exists idx_order_details_product_id on public.order_details (product_id);

alter table public.order_details enable row level security;

-- ============================================================
-- Row Level Security (RLS) Policies
-- ============================================================

-- Customers
create policy "Customers can view own record"
  on public.customers for select
  using (auth_user_id = auth.uid() or public.is_admin());

create policy "Customers can update own profile without changing role"
  on public.customers for update
  using (auth_user_id = auth.uid())
  with check (
    auth_user_id = auth.uid()
    and role = (select c.role from public.customers c where c.auth_user_id = auth.uid())
  );

create policy "Admins can manage customers"
  on public.customers for all
  using (public.is_admin());

-- Products
create policy "Anyone can view active products"
  on public.products for select
  using (is_active = true or public.is_admin());

create policy "Admins can insert products"
  on public.products for insert
  with check (public.is_admin());

create policy "Admins can update products"
  on public.products for update
  using (public.is_admin());

create policy "Admins can delete products"
  on public.products for delete
  using (public.is_admin());

-- Orders
create policy "Customers can view own orders"
  on public.orders for select
  using (customer_id = public.current_customer_id() or public.is_admin());

create policy "Customers can create own orders"
  on public.orders for insert
  with check (customer_id = public.current_customer_id());

create policy "Admins can update orders"
  on public.orders for update
  using (public.is_admin());

-- Order Details
create policy "Customers can view own order details"
  on public.order_details for select
  using (
    exists (
      select 1 from public.orders o
      where o.id = order_id
        and (o.customer_id = public.current_customer_id() or public.is_admin())
    )
  );

create policy "Customers can insert own order details"
  on public.order_details for insert
  with check (
    exists (
      select 1 from public.orders o
      where o.id = order_id
        and o.customer_id = public.current_customer_id()
    )
  );
