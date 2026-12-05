-- =====================================================================
-- App Stock — modelo de dados da Fase 1 (MVP)
--
-- Estrutura:
--   categories  (tipo de artigo: Mochilas, Telemóveis, Ténis...)
--   brands      (Marca: Osprey, Apple...)
--   models      (Modelo: Atmos AG 50, iPhone 13...)   -> pertence a uma marca
--   variants    (Variante: 50L Azul, 128GB Preto...)  -> pertence a um modelo
--   platforms   (Vinted, OLX, Wallapop... + as tuas)
--   items       (cada unidade física que compraste)
--   item_listings (onde cada artigo está anunciado)
--   sales       (a venda de um artigo: preço, taxas, portes)
--
-- Todos os dados pertencem a um utilizador (user_id) e estão protegidos
-- por Row Level Security: cada pessoa só vê o que é seu.
-- =====================================================================

-- ---------- Tipos ----------
create type item_condition as enum ('novo', 'segunda_mao');
create type item_state as enum ('novo', 'como_novo', 'usado', 'com_defeito');
create type item_status as enum ('em_stock', 'vendido');

-- ---------- Categorias ----------
create table categories (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name text not null check (length(trim(name)) > 0),
  created_at timestamptz not null default now()
);
create unique index categories_user_name_key on categories (user_id, lower(trim(name)));

-- ---------- Marcas ----------
create table brands (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name text not null check (length(trim(name)) > 0),
  created_at timestamptz not null default now()
);
create unique index brands_user_name_key on brands (user_id, lower(trim(name)));

-- ---------- Modelos ----------
create table models (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  brand_id uuid not null references brands (id) on delete cascade,
  category_id uuid references categories (id) on delete set null,
  name text not null check (length(trim(name)) > 0),
  created_at timestamptz not null default now()
);
create unique index models_brand_name_key on models (brand_id, lower(trim(name)));
create index models_user_idx on models (user_id);

-- ---------- Variantes ----------
create table variants (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  model_id uuid not null references models (id) on delete cascade,
  name text not null check (length(trim(name)) > 0),
  created_at timestamptz not null default now()
);
create unique index variants_model_name_key on variants (model_id, lower(trim(name)));

-- ---------- Plataformas ----------
-- user_id nulo = plataforma predefinida, visível para todos.
create table platforms (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users (id) on delete cascade default auth.uid(),
  name text not null check (length(trim(name)) > 0),
  sort_order int not null default 100,
  created_at timestamptz not null default now()
);
create unique index platforms_user_name_key
  on platforms (coalesce(user_id, '00000000-0000-0000-0000-000000000000'::uuid), lower(trim(name)));

insert into platforms (user_id, name, sort_order) values
  (null, 'Vinted', 1),
  (null, 'OLX', 2),
  (null, 'Wallapop', 3),
  (null, 'Facebook Marketplace', 4),
  (null, 'Feira / Loja física', 5),
  (null, 'Outra', 99);

-- ---------- Artigos (cada unidade física) ----------
create table items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  model_id uuid not null references models (id) on delete restrict,
  variant_id uuid references variants (id) on delete set null,
  condition item_condition not null default 'segunda_mao',
  state item_state not null default 'usado',
  status item_status not null default 'em_stock',
  purchase_price numeric(10, 2) not null default 0 check (purchase_price >= 0),
  purchase_date date not null default current_date,
  purchase_platform_id uuid references platforms (id) on delete set null,
  asking_price numeric(10, 2) check (asking_price >= 0),
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index items_user_status_idx on items (user_id, status);
create index items_model_idx on items (model_id);

-- ---------- Onde está anunciado ----------
create table item_listings (
  item_id uuid not null references items (id) on delete cascade,
  platform_id uuid not null references platforms (id) on delete cascade,
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (item_id, platform_id)
);

-- ---------- Vendas ----------
create table sales (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  item_id uuid not null unique references items (id) on delete cascade,
  platform_id uuid references platforms (id) on delete set null,
  sale_price numeric(10, 2) not null check (sale_price >= 0),
  fees numeric(10, 2) not null default 0 check (fees >= 0),
  shipping_cost numeric(10, 2) not null default 0 check (shipping_cost >= 0),
  sale_date date not null default current_date,
  created_at timestamptz not null default now()
);
create index sales_user_date_idx on sales (user_id, sale_date);

-- ---------- Manter items.status e updated_at coerentes ----------
create function set_updated_at() returns trigger
language plpgsql as $$
begin
  new.updated_at := now();
  return new;
end $$;

create trigger items_updated_at before update on items
  for each row execute function set_updated_at();

create function sync_item_status() returns trigger
language plpgsql security invoker as $$
begin
  if tg_op = 'DELETE' then
    update items set status = 'em_stock' where id = old.item_id;
    return old;
  end if;
  update items set status = 'vendido' where id = new.item_id;
  return new;
end $$;

create trigger sales_sync_status after insert or delete on sales
  for each row execute function sync_item_status();

-- ---------- Vista com tudo junto (para listas, filtros e lucro) ----------
create view item_overview with (security_invoker = true) as
select
  i.id,
  i.user_id,
  i.status,
  i.condition,
  i.state,
  i.purchase_price,
  i.purchase_date,
  i.purchase_platform_id,
  pp.name as purchase_platform_name,
  i.asking_price,
  i.notes,
  i.created_at,
  m.id as model_id,
  m.name as model_name,
  b.id as brand_id,
  b.name as brand_name,
  c.id as category_id,
  c.name as category_name,
  v.id as variant_id,
  v.name as variant_name,
  s.id as sale_id,
  s.sale_price,
  s.fees,
  s.shipping_cost,
  s.sale_date,
  s.platform_id as sale_platform_id,
  sp.name as sale_platform_name,
  case when s.id is not null
    then s.sale_price - s.fees - s.shipping_cost - i.purchase_price
  end as net_profit,
  coalesce(
    (select array_agg(l.platform_id) from item_listings l where l.item_id = i.id),
    '{}'::uuid[]
  ) as listed_platform_ids,
  -- todas as plataformas ligadas ao artigo (compra, anúncio, venda), para filtrar
  array_remove(
    array[i.purchase_platform_id, s.platform_id]
      || coalesce((select array_agg(l.platform_id) from item_listings l where l.item_id = i.id), '{}'::uuid[]),
    null
  ) as all_platform_ids
from items i
join models m on m.id = i.model_id
join brands b on b.id = m.brand_id
left join categories c on c.id = m.category_id
left join variants v on v.id = i.variant_id
left join platforms pp on pp.id = i.purchase_platform_id
left join sales s on s.item_id = i.id
left join platforms sp on sp.id = s.platform_id;

-- ---------- Row Level Security ----------
alter table categories enable row level security;
alter table brands enable row level security;
alter table models enable row level security;
alter table variants enable row level security;
alter table platforms enable row level security;
alter table items enable row level security;
alter table item_listings enable row level security;
alter table sales enable row level security;

create policy "own rows" on categories for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "own rows" on brands for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "own rows" on models for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "own rows" on variants for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "own rows" on items for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "own rows" on item_listings for all to authenticated
  using (user_id = (select auth.uid()))
  with check (
    user_id = (select auth.uid())
    and exists (select 1 from items i where i.id = item_id and i.user_id = (select auth.uid()))
  );
create policy "own rows" on sales for all to authenticated
  using (user_id = (select auth.uid()))
  with check (
    user_id = (select auth.uid())
    and exists (select 1 from items i where i.id = item_id and i.user_id = (select auth.uid()))
  );

-- Plataformas: ver as predefinidas + as tuas; só podes alterar as tuas.
create policy "read default and own" on platforms for select to authenticated
  using (user_id is null or user_id = (select auth.uid()));
create policy "insert own" on platforms for insert to authenticated
  with check (user_id = (select auth.uid()));
create policy "update own" on platforms for update to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "delete own" on platforms for delete to authenticated
  using (user_id = (select auth.uid()));

-- ---------- Permissões da API (utilizadores com sessão iniciada) ----------
grant usage on schema public to authenticated;
grant select, insert, update, delete on all tables in schema public to authenticated;
