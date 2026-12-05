import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { ItemOverview } from "./types";

export type Level = "marca" | "modelo" | "variante";
export const TABLE: Record<Level, "brands" | "models" | "variants"> = {
  marca: "brands",
  modelo: "models",
  variante: "variants",
};

export type Stats = {
  units: number;
  sold: number;
  inStock: number;
  profit: number;
  avgBuy: number | null;
  avgSell: number | null;
  margin: number | null;
};

const avg = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null);

export function stats(rows: ItemOverview[]): Stats {
  const sold = rows.filter((r) => r.status === "vendido");
  const profit = sold.reduce((a, r) => a + Number(r.net_profit ?? 0), 0);
  const soldCost = sold.reduce((a, r) => a + Number(r.purchase_price), 0);
  return {
    units: rows.length,
    sold: sold.length,
    inStock: rows.length - sold.length,
    profit,
    avgBuy: avg(rows.map((r) => Number(r.purchase_price))),
    avgSell: avg(sold.map((r) => Number(r.sale_price))),
    margin: soldCost ? (profit / soldCost) * 100 : null,
  };
}

export type PricePoint = { month: string; buy: number | null; sell: number | null; nBuy: number; nSell: number };

/** Preço médio de compra (pela data de compra) e de venda (pela data de venda), por mês. */
export function priceSeries(rows: ItemOverview[]): PricePoint[] {
  const months = new Set<string>();
  for (const r of rows) {
    months.add(r.purchase_date.slice(0, 7));
    if (r.sale_date) months.add(r.sale_date.slice(0, 7));
  }
  const sorted = [...months].sort();
  if (!sorted.length) return [];
  // Preenche os meses em falta entre o primeiro e o último (no máximo 24).
  const out: string[] = [];
  let [y, m] = sorted[0].split("-").map(Number);
  const last = sorted[sorted.length - 1];
  while (out.length < 240) {
    const key = `${y}-${String(m).padStart(2, "0")}`;
    out.push(key);
    if (key >= last) break;
    m++;
    if (m > 12) { m = 1; y++; }
  }
  return out.slice(-24).map((month) => {
    const b = rows.filter((r) => r.purchase_date.startsWith(month)).map((r) => Number(r.purchase_price));
    const s = rows.filter((r) => r.sale_date?.startsWith(month)).map((r) => Number(r.sale_price));
    return { month, buy: avg(b), sell: avg(s), nBuy: b.length, nSell: s.length };
  });
}

/** Links temporários (1 hora) para as fotos privadas. */
export async function signedUrls(supabase: SupabaseClient, paths: (string | null)[]) {
  const unique = [...new Set(paths.filter((p): p is string => Boolean(p)))];
  const map = new Map<string, string>();
  if (!unique.length) return map;
  const { data } = await supabase.storage.from("fotos").createSignedUrls(unique, 3600);
  for (const d of data ?? []) if (d.path && d.signedUrl) map.set(d.path, d.signedUrl);
  return map;
}
