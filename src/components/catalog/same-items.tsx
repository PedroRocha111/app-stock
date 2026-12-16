import { money } from "@/lib/format";
import { STATE_LABELS, STATES, type ItemOverview } from "@/lib/types";

const avg = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null);
const days = (a: string, b: string) => Math.round((Date.parse(b) - Date.parse(a)) / 86_400_000);

/**
 * Compara artigos totalmente iguais (mesma marca, modelo, variante e estado):
 * quanto pagaste, por quanto vendeste, quanto lucraste e quanto tempo demorou a vender.
 */
export function SameItems({ items, byVariant }: { items: ItemOverview[]; byVariant: boolean }) {
  const groups = new Map<string, { label: string; stateOrder: number; rows: ItemOverview[] }>();
  for (const i of items) {
    const key = `${byVariant ? (i.variant_id ?? "") : ""}|${i.state}`;
    const label = [byVariant ? (i.variant_name ?? "Sem variante") : null, STATE_LABELS[i.state] ?? i.state].filter(Boolean).join(" · ");
    const g = groups.get(key) ?? { label, stateOrder: STATES.indexOf(i.state), rows: [] };
    g.rows.push(i);
    groups.set(key, g);
  }
  const list = [...groups.values()].sort((a, b) => b.rows.length - a.rows.length || a.stateOrder - b.stateOrder);
  if (!list.length) return null;

  return (
    <section className="card space-y-3">
      <div>
        <h2 className="font-semibold">Comparar artigos iguais</h2>
        <p className="text-xs text-zinc-500">
          Agrupados por {byVariant ? "variante e estado" : "estado"}: o que pagaste e por quanto vendeste exatamente o mesmo artigo.
        </p>
      </div>
      <ul className="space-y-2">
        {list.map((g) => {
          const buys = g.rows.map((r) => Number(r.purchase_price));
          const sold = g.rows.filter((r) => r.status === "vendido" && r.sale_date);
          const sells = sold.map((r) => Number(r.sale_price));
          const profit = avg(sold.map((r) => Number(r.net_profit ?? 0)));
          const time = avg(sold.map((r) => days(r.purchase_date, r.sale_date!)));
          const range = (xs: number[]) => (xs.length > 1 && Math.min(...xs) !== Math.max(...xs) ? `${money(Math.min(...xs))} a ${money(Math.max(...xs))}` : "");
          return (
            <li key={g.label} className="rounded-xl bg-zinc-50 p-3 text-sm dark:bg-zinc-900">
              <div className="flex items-baseline justify-between gap-2">
                <p className="font-semibold">{g.label}</p>
                <p className="shrink-0 text-xs text-zinc-500">
                  {g.rows.length} {g.rows.length === 1 ? "unidade" : "unidades"}
                </p>
              </div>
              <dl className="mt-2 grid grid-cols-2 gap-x-3 gap-y-1.5">
                <div>
                  <dt className="text-xs text-zinc-500">Pagaste em média</dt>
                  <dd className="font-medium tabular-nums">
                    {money(avg(buys))}
                    <span className="block text-xs font-normal text-zinc-500">{range(buys)}</span>
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-zinc-500">Vendeste em média</dt>
                  <dd className="font-medium tabular-nums">
                    {sells.length ? money(avg(sells)) : "—"}
                    <span className="block text-xs font-normal text-zinc-500">{range(sells)}</span>
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-zinc-500">Lucro médio</dt>
                  <dd className={`font-medium tabular-nums ${profit === null ? "" : profit >= 0 ? "text-emerald-700 dark:text-emerald-400" : "text-rose-600"}`}>
                    {profit === null ? "—" : `${profit > 0 ? "+" : ""}${money(profit)}`}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-zinc-500">Tempo até vender</dt>
                  <dd className="font-medium tabular-nums">{time === null ? "—" : `${Math.round(time)} dias`}</dd>
                </div>
              </dl>
              <p className="mt-2 text-xs text-zinc-500">
                {sold.length} {sold.length === 1 ? "vendida" : "vendidas"} · {g.rows.length - sold.length} em stock
              </p>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
