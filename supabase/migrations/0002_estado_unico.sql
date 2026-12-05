-- =====================================================================
-- 0002 — Condição e estado passam a ser um só campo: "estado"
--
-- Antes: condição (Novo / Segunda mão) + estado (Novo, Como novo, Usado, Com defeito),
-- o que permitia combinações sem sentido (ex: condição Novo + estado Usado).
-- Agora: um único estado, com os níveis usados na Vinted.
--
-- Conversão dos artigos existentes:
--   novo (condição novo)        -> novo_com_etiqueta
--   novo (condição segunda mão) -> novo_sem_etiqueta
--   como_novo                   -> muito_bom
--   usado                       -> bom
--   com_defeito                 -> com_defeito
-- =====================================================================

begin;

create type item_grade as enum (
  'novo_com_etiqueta',
  'novo_sem_etiqueta',
  'muito_bom',
  'bom',
  'satisfatorio',
  'com_defeito'
);

drop view item_overview;

alter table items add column grade item_grade;

update items set grade = case
  when state = 'novo' and condition = 'novo' then 'novo_com_etiqueta'
  when state = 'novo' then 'novo_sem_etiqueta'
  when state = 'como_novo' then 'muito_bom'
  when state = 'usado' then 'bom'
  else 'com_defeito'
end::item_grade;

alter table items drop column state;
alter table items drop column condition;
alter table items rename column grade to state;
alter table items alter column state set not null;
alter table items alter column state set default 'bom';

drop type item_state;
drop type item_condition;
alter type item_grade rename to item_state;

create view item_overview with (security_invoker = true) as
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
  ) as all_platform_ids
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
