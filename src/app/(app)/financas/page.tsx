import type { Metadata } from "next";
import Link from "next/link";
import { ClearMonth, DailyChart, FinanceFilters, FinanceTabs, MonthlyChart } from "@/components/finance-view";
import { GoalCard } from "@/components/goal-card";
import { getCatalog } from "@/lib/data";
import { money } from "@/lib/format";
import { requireUser } from "@/lib/supabase/server";
import type { ItemOverview } from "@/lib/types";

export const metadata: Metadata = { title: "Finanças" };

const MONTHS = ["Jan", "Fev", "Mar", "Abr", "Mai", "Jun", "Jul", "Ago", "Set", "Out", "Nov", "Dez"];
const MONTHS_LONG = [
  "janeiro", "fevereiro", "março", "abril", "maio", "junho",
  "julho", "agosto", "setembro", "outubro", "novembro", "dezembro",
];
const STALE_DAYS = 60;

type Row = Pick<
  ItemOverview,
  | "id" | "status" | "purchase_price" | "purchase_date" | "sale_date" | "sale_price" | "fees"
  | "shipping_cost" | "net_profit" | "model_id" | "brand_name" | "model_name" | "category_id" | "all_platform_ids"
  | "purchase_platform_id"
>;

const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";
const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0);
const days = (a: string, b: string) => Math.round((Date.parse(b) - Date.parse(a)) / 86_400_000);

export default async function FinancePage({ searchParams }: PageProps<"/financas">) {
  const sp = await searchParams;
  const now = new Date();
  const thisYear = String(now.getFullYear());
  const ano = /^\d{4}$/.test(one(sp.ano)) ? one(sp.ano) : thisYear;
  const mes = /^(0[1-9]|1[0-2])$/.test(one(sp.mes)) ? one(sp.mes) : "";
  const cat = one(sp.cat);
  const plat = one(sp.plat);
  const vista = one(sp.vista) === "gastos" ? "gastos" : "";
  const params = { vista, ano, mes, cat, plat };

  const { supabase, userId } = await requireUser();
  const [catalog, res, goalRes] = await Promise.all([
    getCatalog(supabase),
    supabase
      .from("item_overview")
      .select(
        "id, status, purchase_price, purchase_date, sale_date, sale_price, fees, shipping_cost, net_profit, model_id, brand_name, model_name, category_id, all_platform_ids, purchase_platform_id",
      ),
    supabase.from("profiles").select("goal_profit, goal_sales").eq("id", userId).maybeSingle(),
  ]);
  if (res.error) throw new Error(res.error.message);

  const all = ((res.data ?? []) as Row[]).filter(
    (r) => (!cat || r.category_id === cat) && (!plat || r.all_platform_ids.includes(plat)),
  );

  const years = Array.from(
    new Set([thisYear, ano, ...all.flatMap((r) => [r.purchase_date, r.sale_date].filter(Boolean).map((d) => d!.slice(0, 4)))]),
  ).sort((a, b) => b.localeCompare(a));

  const sold = all.filter((r) => r.status === "vendido" && r.sale_date);
  const soldYear = sold.filter((r) => r.sale_date!.startsWith(ano));
  const period = mes ? `${ano}-${mes}` : ano;
  const soldPeriod = sold.filter((r) => r.sale_date!.startsWith(period));
  const boughtPeriod = all.filter((r) => r.purchase_date.startsWith(period));

  // Gráfico mensal
  const monthBars = MONTHS.map((label, i) => {
    const key = String(i + 1).padStart(2, "0");
    const rows = soldYear.filter((r) => r.sale_date!.slice(5, 7) === key);
    return {
      key,
      label,
      value: sum(rows.map((r) => Number(r.net_profit))),
      detail: `${MONTHS_LONG[i]} ${ano} · ${rows.length} vendas ·`,
    };
  });

  // Gráfico diário do mês escolhido
  const dayBars = mes
    ? Array.from({ length: new Date(Number(ano), Number(mes), 0).getDate() }, (_, i) => {
        const d = String(i + 1).padStart(2, "0");
        const rows = soldPeriod.filter((r) => r.sale_date!.slice(8, 10) === d);
        return {
          key: d,
          label: String(i + 1),
          value: sum(rows.map((r) => Number(r.net_profit))),
          detail: `${i + 1} ${MONTHS_LONG[Number(mes) - 1]} · ${rows.length} vendas ·`,
        };
      })
    : [];

  // Indicadores do período
  const profit = sum(soldPeriod.map((r) => Number(r.net_profit)));
  const revenue = sum(soldPeriod.map((r) => Number(r.sale_price)));
  const costs = sum(soldPeriod.map((r) => Number(r.fees) + Number(r.shipping_cost)));
  const soldCost = sum(soldPeriod.map((r) => Number(r.purchase_price)));
  const invested = sum(boughtPeriod.map((r) => Number(r.purchase_price)));
  const margin = soldCost ? (profit / soldCost) * 100 : null;
  const avgDays = soldPeriod.length
    ? Math.round(sum(soldPeriod.map((r) => days(r.purchase_date, r.sale_date!))) / soldPeriod.length)
    : null;

  // Parados em stock (sempre à data de hoje)
  const today = now.toISOString().slice(0, 10);
  const stale = all
    .filter((r) => r.status === "em_stock" && days(r.purchase_date, today) > STALE_DAYS)
    .sort((a, b) => a.purchase_date.localeCompare(b.purchase_date));

  // Mais vendidos no período
  const byModel = new Map<string, { id: string; name: string; units: number; profit: number; revenue: number }>();
  for (const r of soldPeriod) {
    const m = byModel.get(r.model_id) ?? { id: r.model_id, name: `${r.brand_name} ${r.model_name}`, units: 0, profit: 0, revenue: 0 };
    m.units++;
    m.profit += Number(r.net_profit);
    m.revenue += Number(r.sale_price);
    byModel.set(r.model_id, m);
  }
  const top = [...byModel.values()].sort((a, b) => b.units - a.units || b.profit - a.profit).slice(0, 5);
  // Meta: do mês escolhido ou, a ver o ano atual, do mês corrente. Conta todas as vendas (sem filtros).
  const thisMonthKey = now.toISOString().slice(0, 7);
  const goalMonth = mes ? `${ano}-${mes}` : ano === thisYear ? thisMonthKey : "";
  const goalSold = ((res.data ?? []) as Row[]).filter((r) => r.status === "vendido" && r.sale_date?.startsWith(goalMonth || "x"));
  const periodLabel = mes ? `${MONTHS_LONG[Number(mes) - 1]} de ${ano}` : ano;

  const header = (
    <>
      <h1 className="text-2xl font-bold">Finanças</h1>
      <FinanceTabs params={params} />
      <FinanceFilters params={params} years={years} categories={catalog.categories} platforms={catalog.platforms} />
    </>
  );

  if (vista === "gastos") {
    // Gastos: compras pela data de compra + taxas e portes pela data de venda.
    const extras = (r: Row) => Number(r.fees ?? 0) + Number(r.shipping_cost ?? 0);
    const spendIn = (prefix: string) => {
      const bought = all.filter((r) => r.purchase_date.startsWith(prefix));
      const soldIn = sold.filter((r) => r.sale_date!.startsWith(prefix));
      const purchases = sum(bought.map((r) => Number(r.purchase_price)));
      const fees = sum(soldIn.map(extras));
      return { bought, purchases, fees, total: purchases + fees };
    };
    const spendMonths = MONTHS.map((label, i) => {
      const key = String(i + 1).padStart(2, "0");
      const s = spendIn(`${ano}-${key}`);
      return {
        key,
        label,
        value: s.total,
        detail: `${MONTHS_LONG[i]} ${ano} · ${s.bought.length} compras ·`,
      };
    });
    const spendDays = mes
      ? Array.from({ length: new Date(Number(ano), Number(mes), 0).getDate() }, (_, i) => {
          const d = String(i + 1).padStart(2, "0");
          const s = spendIn(`${ano}-${mes}-${d}`);
          return {
            key: d,
            label: String(i + 1),
            value: s.total,
            detail: `${i + 1} ${MONTHS_LONG[Number(mes) - 1]} · ${s.bought.length} compras ·`,
          };
        })
      : [];
    const p = spendIn(period);
    const avg = p.bought.length ? p.purchases / p.bought.length : null;
    const inStock = all.filter((r) => r.status === "em_stock");

    const groupBy = (key: (r: Row) => string | null, names: Map<string, string>) => {
      const m = new Map<string, { name: string; units: number; total: number }>();
      for (const r of p.bought) {
        const k = key(r) ?? "";
        const g = m.get(k) ?? { name: k ? (names.get(k) ?? "—") : "Sem informação", units: 0, total: 0 };
        g.units++;
        g.total += Number(r.purchase_price);
        m.set(k, g);
      }
      return [...m.values()].sort((a, b) => b.total - a.total).slice(0, 5);
    };
    const byCat = groupBy((r) => r.category_id, new Map(catalog.categories.map((c) => [c.id, c.name])));
    const byPlat = groupBy((r) => r.purchase_platform_id, new Map(catalog.platforms.map((x) => [x.id, x.name])));

    return (
      <div className="space-y-4">
        {header}

        <section className="card">
          <div className="mb-6 flex items-baseline justify-between">
            <h2 className="font-semibold">Gastos por mês</h2>
            <span className="text-xs text-zinc-500">toca num mês para ver os dias</span>
          </div>
          <MonthlyChart params={params} bars={spendMonths} tone="spend" label={`Gastos por mês em ${ano}`} />
        </section>

        {mes && (
          <section className="card">
            <div className="mb-6 flex items-baseline justify-between">
              <h2 className="font-semibold">Gastos por dia · {periodLabel}</h2>
              <ClearMonth params={params} />
            </div>
            <DailyChart bars={spendDays} tone="spend" label={`Gastos por dia em ${periodLabel}`} />
          </section>
        )}

        <section>
          <h2 className="mb-2 text-sm font-semibold text-zinc-500">Resumo de {periodLabel}</h2>
          <div className="grid grid-cols-2 gap-2">
            <Tile label="Total gasto" value={money(p.total)} sub="compras + taxas e portes" />
            <Tile label="Em compras" value={money(p.purchases)} sub={`${p.bought.length} artigos comprados`} />
            <Tile label="Taxas e portes" value={money(p.fees)} sub="das vendas do período" />
            <Tile label="Custo médio" value={avg === null ? "—" : money(avg)} sub="por artigo comprado" />
            <Tile
              label="Stock atual"
              value={money(sum(inStock.map((r) => Number(r.purchase_price))))}
              sub={`${inStock.length} artigos por vender`}
            />
          </div>
        </section>

        <SpendTable title={`Onde gastaste mais · ${periodLabel}`} col="Categoria" rows={byCat} />
        <SpendTable title={`Onde compraste · ${periodLabel}`} col="Plataforma" rows={byPlat} />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {header}

      <section className="card">
        <div className="mb-6 flex items-baseline justify-between">
          <h2 className="font-semibold">Lucro líquido por mês</h2>
          <span className="text-xs text-zinc-500">toca num mês para ver os dias</span>
        </div>
        <MonthlyChart params={params} bars={monthBars} />
      </section>

      {mes && (
        <section className="card">
          <div className="mb-6 flex items-baseline justify-between">
            <h2 className="font-semibold">Lucro por dia · {periodLabel}</h2>
            <ClearMonth params={params} />
          </div>
          <DailyChart bars={dayBars} label={`Lucro líquido por dia em ${periodLabel}`} />
        </section>
      )}

      {goalMonth && (
        <GoalCard
          title={goalMonth === thisMonthKey ? "Meta deste mês" : `Meta · ${MONTHS_LONG[Number(goalMonth.slice(5, 7)) - 1]} de ${goalMonth.slice(0, 4)}`}
          profit={sum(goalSold.map((r) => Number(r.net_profit)))}
          sales={goalSold.length}
          goalProfit={goalRes.data?.goal_profit === null || goalRes.data?.goal_profit === undefined ? null : Number(goalRes.data.goal_profit)}
          goalSales={goalRes.data?.goal_sales ?? null}
        />
      )}

      <section>
        <h2 className="mb-2 text-sm font-semibold text-zinc-500">Resumo de {periodLabel}</h2>
        <div className="grid grid-cols-2 gap-2">
          <Tile label="Lucro líquido" value={money(profit)} tone={profit} sub={`${soldPeriod.length} vendas`} />
          <Tile label="Margem média" value={margin === null ? "—" : `${margin.toFixed(0)}%`} sub="sobre o custo" />
          <Tile label="Faturado" value={money(revenue)} sub={`${money(costs)} em taxas e portes`} />
          <Tile label="Investido em compras" value={money(invested)} sub={`${boughtPeriod.length} artigos comprados`} />
          <Tile label="Tempo até vender" value={avgDays === null ? "—" : `${avgDays} dias`} sub="em média" />
          <Tile
            label={`Parados há +${STALE_DAYS} dias`}
            value={String(stale.length)}
            sub={`${money(sum(stale.map((r) => Number(r.purchase_price))))} empatados`}
          />
        </div>
      </section>

      <section className="card">
        <h2 className="mb-3 font-semibold">Mais vendidos · {periodLabel}</h2>
        {top.length === 0 ? (
          <p className="text-sm text-zinc-500">Sem vendas neste período.</p>
        ) : (
          <table className="w-full text-sm">
            <thead className="text-left text-xs text-zinc-500">
              <tr>
                <th className="pb-2 font-medium">Modelo</th>
                <th className="pb-2 text-right font-medium">Vendas</th>
                <th className="pb-2 text-right font-medium">Lucro</th>
              </tr>
            </thead>
            <tbody>
              {top.map((m) => (
                <tr key={m.id} className="border-t border-black/5 dark:border-white/10">
                  <td className="py-2">
                    <Link href={`/catalogo/modelo/${m.id}`} className="underline-offset-2 hover:underline">
                      {m.name}
                    </Link>
                  </td>
                  <td className="py-2 text-right tabular-nums">{m.units}</td>
                  <td className={`py-2 text-right font-medium tabular-nums ${m.profit >= 0 ? "text-emerald-700 dark:text-emerald-400" : "text-rose-600"}`}>
                    {money(m.profit)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>

      {stale.length > 0 && (
        <section className="card">
          <h2 className="mb-3 font-semibold">Parados há mais de {STALE_DAYS} dias</h2>
          <ul className="space-y-2 text-sm">
            {stale.slice(0, 8).map((r) => (
              <li key={r.id} className="flex justify-between gap-2">
                <Link href={`/items/${r.id}`} className="truncate underline-offset-2 hover:underline">
                  {r.brand_name} {r.model_name}
                </Link>
                <span className="shrink-0 text-zinc-500 tabular-nums">
                  {days(r.purchase_date, today)} dias · {money(r.purchase_price)}
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}

function Tile({ label, value, sub, tone }: { label: string; value: string; sub?: string; tone?: number }) {
  const color = tone === undefined ? "" : tone >= 0 ? "text-emerald-700 dark:text-emerald-400" : "text-rose-600";
  return (
    <div className="card p-3">
      <p className="text-xs text-zinc-500">{label}</p>
      <p className={`mt-1 text-xl font-bold tabular-nums ${color}`}>{value}</p>
      {sub && <p className="text-xs text-zinc-500">{sub}</p>}
    </div>
  );
}

function SpendTable({ title, col, rows }: { title: string; col: string; rows: { name: string; units: number; total: number }[] }) {
  return (
    <section className="card">
      <h2 className="mb-3 font-semibold">{title}</h2>
      {rows.length === 0 ? (
        <p className="text-sm text-zinc-500">Sem compras neste período.</p>
      ) : (
        <table className="w-full text-sm">
          <thead className="text-left text-xs text-zinc-500">
            <tr>
              <th className="pb-2 font-medium">{col}</th>
              <th className="pb-2 text-right font-medium">Artigos</th>
              <th className="pb-2 text-right font-medium">Gasto</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.name} className="border-t border-black/5 dark:border-white/10">
                <td className="py-2">{r.name}</td>
                <td className="py-2 text-right tabular-nums">{r.units}</td>
                <td className="py-2 text-right font-medium tabular-nums">{money(r.total)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  );
}
