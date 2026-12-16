-- =====================================================================
-- 0008 — Meta de vendas do mês
-- Corre depois do 0007_fotos_artigos.sql.
-- Cada pessoa pode definir uma meta mensal de lucro e/ou de número de vendas.
-- =====================================================================

begin;

alter table profiles
  add column if not exists goal_profit numeric(10, 2)
    check (goal_profit is null or (goal_profit > 0 and goal_profit <= 1000000)),
  add column if not exists goal_sales integer
    check (goal_sales is null or (goal_sales > 0 and goal_sales <= 10000));

commit;
