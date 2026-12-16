-- =====================================================================
-- 0007 — Foto em cada artigo
-- Corre depois do 0006_perfil_v2.sql.
-- =====================================================================

begin;

alter table items add column if not exists image_path text;
alter table items drop constraint if exists items_image_path_own;
alter table items add constraint items_image_path_own
  check (image_path is null or image_path like user_id::text || '/%');

-- A vista passa a incluir a foto (coluna nova no fim, o resto fica igual).
create or replace view item_overview with (security_invoker = true) as
select
  i.id,
  i.user_id,
  i.status,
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
  ) as all_platform_ids,
  i.image_path
from items i
join models m on m.id = i.model_id
join brands b on b.id = m.brand_id
left join categories c on c.id = m.category_id
left join variants v on v.id = i.variant_id
left join platforms pp on pp.id = i.purchase_platform_id
left join sales s on s.item_id = i.id
left join platforms sp on sp.id = s.platform_id;
grant select on item_overview to authenticated;

commit;
