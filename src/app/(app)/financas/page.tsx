import type { Metadata } from "next";
import Link from "next/link";
import { ClearMonth, DailyChart, FinanceFilters, MonthlyChart } from "@/components/finance-view";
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
  const params = { ano, mes, cat, plat };

  const { supabase } = await requireUser();
  const [catalog, res] = await Promise.all([
    getCatalog(supabase),
    supabase
      .from("item_overview")
      .select(
        "id, status, purchase_price, purchase_date, sale_date, sale_price, fees, shipping_cost, net_profit, model_id, brand_name, model_name, category_id, all_platform_ids",
      ),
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
  const periodLabel = mes ? `${MONTHS_LONG[Number(mes) - 1]} de ${ano}` : ano;

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Finanças</h1>

      <FinanceFilters params={params} years={years} categories={catalog.categories} platforms={catalog.platforms} />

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
