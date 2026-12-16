import type { Metadata } from "next";
import Link from "next/link";
import { GoalCard } from "@/components/goal-card";
import { ListControls } from "@/components/list-controls";
import { MonthPicker } from "@/components/month-picker";
import { signedUrls } from "@/lib/catalog";
import { itemTitle, money } from "@/lib/format";
import { matchItems } from "@/lib/search";
import { requireUser } from "@/lib/supabase/server";
import type { ItemOverview } from "@/lib/types";

export const metadata: Metadata = { title: "Vendas" };

const MONTHS = [
  "janeiro", "fevereiro", "março", "abril", "maio", "junho",
  "julho", "agosto", "setembro", "outubro", "novembro", "dezembro",
];
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";
const monthLabel = (ym: string) => {
  const [y, m] = ym.split("-");
  const name = MONTHS[Number(m) - 1];
  return `${name[0].toUpperCase()}${name.slice(1)} ${y}`;
};

/** Vendas: só o que já vendeste, por dia, com o mês escolhido em cima. */
export default async function SalesPage({ searchParams }: PageProps<"/vendas">) {
  const sp = await searchParams;
  const q = one(sp.q).trim();
  const now = new Date();
  const thisMonth = now.toISOString().slice(0, 7);
  const mes = /^\d{4}-(0[1-9]|1[0-2])$/.test(one(sp.mes)) ? one(sp.mes) : one(sp.mes) === "tudo" ? "tudo" : thisMonth;

  const { supabase, userId } = await requireUser();
  const [res, goalRes] = await Promise.all([
    supabase
      .from("item_overview")
      .select("*")
      .eq("status", "vendido")
      .order("sale_date", { ascending: false })
      .order("created_at", { ascending: false }),
    supabase.from("profiles").select("goal_profit, goal_sales").eq("id", userId).maybeSingle(),
  ]);
  const goal = goalRes.data;
  if (res.error) throw new Error(res.error.message);
  const sold = ((res.data ?? []) as ItemOverview[]).filter((i) => i.sale_date);

  const months = [...new Set([thisMonth, ...sold.map((i) => i.sale_date!.slice(0, 7))])].sort().reverse();
  const inPeriod = mes === "tudo" ? sold : sold.filter((i) => i.sale_date!.startsWith(mes));
  const shown = matchItems(inPeriod, q);

  const received = inPeriod.reduce((a, i) => a + Number(i.sale_price), 0);
  const profit = inPeriod.reduce((a, i) => a + Number(i.net_profit ?? 0), 0);

  // Agrupar por dia
  const today = now.toISOString().slice(0, 10);
  const yesterday = new Date(now.getTime() - 86_400_000).toISOString().slice(0, 10);
  const dayLabel = (d: string) =>
    d === today ? "Hoje" : d === yesterday ? "Ontem" : `${Number(d.slice(8, 10))} ${MONTHS[Number(d.slice(5, 7)) - 1].slice(0, 3)}${d.slice(0, 4) === today.slice(0, 4) ? "" : ` ${d.slice(0, 4)}`}`;
  const days = new Map<string, ItemOverview[]>();
  for (const i of shown) days.set(i.sale_date!, [...(days.get(i.sale_date!) ?? []), i]);

  const photos = await signedUrls(supabase, shown.map((i) => i.image_path ?? null));

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">Vendas</h1>
        <MonthPicker
          value={mes}
          options={[...months.map((m) => ({ value: m, label: monthLabel(m) })), { value: "tudo", label: "Desde sempre" }]}
        />
      </div>

      <section className="card grid grid-cols-3 gap-2 [&>div]:min-w-0">
        <div>
          <p className="text-xs text-zinc-500">Vendas</p>
          <p className="text-lg font-bold tabular-nums break-words sm:text-xl">{inPeriod.length}</p>
        </div>
        <div>
          <p className="text-xs text-zinc-500">Recebido</p>
          <p className="text-lg font-bold tabular-nums break-words sm:text-xl">{money(received)}</p>
        </div>
        <div>
          <p className="text-xs text-zinc-500">Lucro</p>
          <p className={`text-lg font-bold tabular-nums break-words sm:text-xl ${profit >= 0 ? "text-emerald-700 dark:text-emerald-400" : "text-rose-600"}`}>
            {profit > 0 ? "+" : ""}
            {money(profit)}
          </p>
        </div>
      </section>

      {mes !== "tudo" && (
        <GoalCard
          title={mes === thisMonth ? "Meta deste mês" : `Meta · ${monthLabel(mes)}`}
          profit={profit}
          sales={inPeriod.length}
          goalProfit={goal?.goal_profit === null || goal?.goal_profit === undefined ? null : Number(goal.goal_profit)}
          goalSales={goal?.goal_sales ?? null}
        />
      )}

      <ListControls q={q} />

      {shown.length === 0 ? (
        <div className="card py-10 text-center text-zinc-500">
          {inPeriod.length ? "Nenhuma venda corresponde a esta pesquisa." : mes === "tudo" ? "Ainda não registaste vendas." : "Não há vendas neste mês. Escolhe outro mês em cima."}
        </div>
      ) : (
        <div className="card px-3 py-1">
          {[...days.entries()].map(([d, rows]) => (
            <section key={d}>
              <h2 className="pt-3 pb-1 text-xs font-semibold text-zinc-500">{dayLabel(d)}</h2>
              <ul>
                {rows.map((i) => {
                  const url = i.image_path ? photos.get(i.image_path) : undefined;
                  const p = Number(i.net_profit ?? 0);
                  return (
                    <li key={i.id} className="border-t border-black/5 first:border-t-0 dark:border-white/10">
                      <Link href={`/items/${i.id}`} className="flex items-center gap-3 py-2.5">
                        {url ? (
                          // eslint-disable-next-line @next/next/no-img-element -- link assinado e temporário do Supabase
                          <img src={url} alt="" loading="lazy" className="h-12 w-12 shrink-0 rounded-lg object-cover ring-1 ring-black/10" />
                        ) : (
                          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-zinc-200 text-sm font-bold text-zinc-500 dark:bg-zinc-800" aria-hidden>
                            {i.brand_name.slice(0, 1).toUpperCase()}
                          </span>
                        )}
                        <div className="min-w-0 flex-1">
                          <p className="truncate font-semibold">{itemTitle(i)}</p>
                          <p className="truncate text-xs text-zinc-500">{[i.sale_platform_name, i.category_name].filter(Boolean).join(" · ")}</p>
                        </div>
                        <div className="shrink-0 text-right">
                          <p className="font-semibold tabular-nums">{money(i.sale_price)}</p>
                          <p className={`text-sm font-medium tabular-nums ${p >= 0 ? "text-emerald-700 dark:text-emerald-400" : "text-rose-600"}`}>
                            {p > 0 ? "+" : ""}
                            {money(p)}
                          </p>
                        </div>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
