import Link from "next/link";
import { Filters } from "@/components/filters";
import { ItemCard } from "@/components/item-card";
import { getCatalog } from "@/lib/data";
import { signedUrls } from "@/lib/catalog";
import { money } from "@/lib/format";
import { requireUser } from "@/lib/supabase/server";
import type { ItemOverview } from "@/lib/types";

type Search = Promise<{ [key: string]: string | string[] | undefined }>;

const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";

export default async function StockPage({ searchParams }: { searchParams: Search }) {
  const sp = await searchParams;
  const status = ["em_stock", "vendido", "todos"].includes(one(sp.status)) ? one(sp.status) : "em_stock";
  const category = one(sp.cat);
  const platform = one(sp.plat);
  const q = one(sp.q).trim();

  const { supabase } = await requireUser();

  let query = supabase.from("item_overview").select("*");
  if (status !== "todos") query = query.eq("status", status);
  if (category) query = query.eq("category_id", category);
  if (platform) query = query.contains("all_platform_ids", [platform]);
  if (q) {
    const safe = q.replace(/[,()*%\\]/g, " ").trim();
    if (safe) query = query.or(`brand_name.ilike.*${safe}*,model_name.ilike.*${safe}*,variant_name.ilike.*${safe}*`);
  }
  query =
    status === "vendido"
      ? query.order("sale_date", { ascending: false }).order("created_at", { ascending: false })
      : query.order("created_at", { ascending: false });

  const [catalog, itemsRes, statsRes] = await Promise.all([
    getCatalog(supabase),
    query.limit(500),
    supabase.from("item_overview").select("status, purchase_price, net_profit, sale_date"),
  ]);
  if (itemsRes.error) throw new Error(itemsRes.error.message);

  const items = (itemsRes.data ?? []) as ItemOverview[];
  const all = (statsRes.data ?? []) as Pick<ItemOverview, "status" | "purchase_price" | "net_profit" | "sale_date">[];
  const inStock = all.filter((i) => i.status === "em_stock");
  const sold = all.filter((i) => i.status === "vendido");
  const month = new Date().toISOString().slice(0, 7);
  const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0);
  const stats = {
    stockCount: inStock.length,
    invested: sum(inStock.map((i) => Number(i.purchase_price))),
    profit: sum(sold.map((i) => Number(i.net_profit ?? 0))),
    monthProfit: sum(sold.filter((i) => i.sale_date?.startsWith(month)).map((i) => Number(i.net_profit ?? 0))),
  };
  const platformMap = new Map(catalog.platforms.map((p) => [p.id, p]));
  const photos = await signedUrls(supabase, items.map((i) => i.image_path ?? null));

  return (
    <div className="space-y-4">
      <section className="grid grid-cols-3 gap-2">
        <Stat label="Em stock" value={String(stats.stockCount)} sub={money(stats.invested)} />
        <Stat label="Lucro este mês" value={money(stats.monthProfit)} positive={stats.monthProfit >= 0} />
        <Stat label="Lucro total" value={money(stats.profit)} positive={stats.profit >= 0} />
      </section>

      <div className="grid grid-cols-2 gap-2">
        <Link href="/simulador" className="btn-secondary text-sm">Simular compra</Link>
        <a href="/exportar" className="btn-secondary text-sm" download>Exportar para Excel</a>
      </div>

      <Filters
        status={status}
        category={category}
        platform={platform}
        q={q}
        categories={catalog.categories}
        platforms={catalog.platforms}
      />

      {items.length === 0 ? (
        <div className="card py-10 text-center text-zinc-500">
          {all.length === 0 ? (
            <>
              <p className="mb-4">Ainda não tens artigos. Começa por adicionar o primeiro!</p>
              <Link href="/items/new" className="btn-primary">
                + Adicionar ao stock
              </Link>
            </>
          ) : (
            <p>Nenhum artigo corresponde a estes filtros.</p>
          )}
        </div>
      ) : (
        <ul className="space-y-2">
          {items.map((item) => (
            <li key={item.id}>
              <ItemCard item={item} platforms={platformMap} photoUrl={item.image_path ? photos.get(item.image_path) : undefined} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function Stat({ label, value, sub, positive }: { label: string; value: string; sub?: string; positive?: boolean }) {
  return (
    <div className="card p-3">
      <p className="text-xs text-zinc-500">{label}</p>
      <p
        className={`mt-1 text-lg leading-tight font-bold ${
          positive === undefined ? "" : positive ? "text-emerald-600" : "text-red-600"
        }`}
      >
        {value}
      </p>
      {sub && <p className="text-xs text-zinc-500">{sub} investidos</p>}
    </div>
  );
}
