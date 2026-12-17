-- Fabricantes (grupos: Ambev, Heineken, Diageo...) e marcas (Skol, Johnnie Walker...).
-- Informação pública da vitrine: qualquer visitante lê o que está ativo; só ADMIN altera.
-- O catálogo (supabase/catalogo_zerograu.sql) preenche as duas tabelas e products.brand_id.

create table public.manufacturers (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  name text not null check (length(trim(name)) > 0),
  supply_channel text,            -- canal de compra do fabricante (ex.: BEES, HEI Shop, The Bar)
  sort_order int not null default 0,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create table public.brands (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  name text not null check (length(trim(name)) > 0),
  manufacturer_id uuid not null references public.manufacturers(id) on delete restrict,
  sort_order int not null default 0,
  active boolean not null default true,
  created_at timestamptz not null default now()
);
create index brands_manufacturer_idx on public.brands (manufacturer_id);

alter table public.products add column if not exists brand_id uuid references public.brands(id) on delete set null;
create index if not exists products_brand_idx on public.products (brand_id);

alter table public.manufacturers enable row level security;
alter table public.brands enable row level security;

create policy manufacturers_read  on public.manufacturers for select using (active or public.is_staff());
create policy manufacturers_write on public.manufacturers for all to authenticated
  using (public.has_role('ADMIN')) with check (public.has_role('ADMIN'));
create policy brands_read  on public.brands for select using (active or public.is_staff());
create policy brands_write on public.brands for all to authenticated
  using (public.has_role('ADMIN')) with check (public.has_role('ADMIN'));

-- Tabelas novas não herdam o grant de 0004: dar explicitamente (o RLS acima decide o que cada um vê/altera)
grant select on public.manufacturers, public.brands to anon, authenticated;
grant insert, update, delete on public.manufacturers, public.brands to authenticated;
grant all on public.manufacturers, public.brands to service_role;
