import Link from "next/link";
import { notFound } from "next/navigation";
import { ItemCard } from "@/components/item-card";
import { getCatalog } from "@/lib/data";
import { marginPct, money } from "@/lib/format";
import { requireUser } from "@/lib/supabase/server";
import type { ItemOverview } from "@/lib/types";

const avg = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null);

export default async function ModelPage({ params }: PageProps<"/models/[id]">) {
  const { id } = await params;
  const { supabase } = await requireUser();
  const [{ data, error }, catalog] = await Promise.all([
    supabase.from("item_overview").select("*").eq("model_id", id).order("purchase_date", { ascending: false }),
    getCatalog(supabase),
  ]);
  if (error) throw new Error(error.message);
  const items = (data ?? []) as ItemOverview[];
  if (!items.length) notFound();

  const sold = items.filter((i) => i.status === "vendido");
  const avgBuy = avg(items.map((i) => Number(i.purchase_price)));
  const avgSell = avg(sold.map((i) => Number(i.sale_price)));
  const avgProfit = avg(sold.map((i) => Number(i.net_profit)));
  const avgSoldCost = avg(sold.map((i) => Number(i.purchase_price)));
  const margin = avgProfit !== null && avgSoldCost ? marginPct(avgProfit, avgSoldCost) : null;
  const platformMap = new Map(catalog.platforms.map((p) => [p.id, p]));
  const first = items[0];

  return (
    <div className="space-y-4">
      <div>
        <Link href="/" className="text-sm text-zinc-500">
          ← Stock
        </Link>
        <h1 className="mt-1 text-2xl font-bold">
          {first.brand_name} {first.model_name}
        </h1>
        <p className="text-zinc-500">
          {items.length} {items.length === 1 ? "unidade" : "unidades"} · {sold.length} vendidas
        </p>
      </div>

      <section className="grid grid-cols-2 gap-2">
        <Box label="Compra média" value={money(avgBuy)} />
        <Box label="Venda média" value={avgSell === null ? "—" : money(avgSell)} />
        <Box label="Lucro médio" value={avgProfit === null ? "—" : money(avgProfit)} tone={avgProfit} />
        <Box label="Margem média" value={margin === null ? "—" : `${margin.toFixed(0)}%`} tone={margin} />
      </section>

      <ul className="space-y-2">
        {items.map((item) => (
          <li key={item.id}>
            <ItemCard item={item} platforms={platformMap} />
          </li>
        ))}
      </ul>
    </div>
  );
}

function Box({ label, value, tone }: { label: string; value: string; tone?: number | null }) {
  const color = tone == null ? "" : tone >= 0 ? "text-emerald-600" : "text-red-600";
  return (
    <div className="card p-3">
      <p className="text-xs text-zinc-500">{label}</p>
      <p className={`mt-1 text-xl font-bold ${color}`}>{value}</p>
    </div>
  );
}
