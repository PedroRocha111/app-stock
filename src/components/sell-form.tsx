"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { sellItem } from "@/app/actions";
import { marginPct, money, parseMoney, today } from "@/lib/format";
import type { ItemOverview, Platform } from "@/lib/types";

const num = (s: string) => {
  const n = parseMoney(s);
  return n === null || Number.isNaN(n) ? 0 : n;
};
const fmt = (n: number | null | undefined) => (n == null ? "" : String(n).replace(".", ","));

export function SellForm({ item, platforms }: { item: ItemOverview; platforms: Platform[] }) {
  const [state, action, pending] = useActionState(sellItem, undefined);
  const [price, setPrice] = useState(fmt(item.sale_price ?? item.asking_price));
  const [fees, setFees] = useState(fmt(item.fees) || "0");
  const [shipping, setShipping] = useState(fmt(item.shipping_cost) || "0");

  const cost = Number(item.purchase_price);
  const profit = num(price) - num(fees) - num(shipping) - cost;
  const margin = marginPct(profit, cost);
  const defaultPlatform = item.sale_platform_id ?? item.listed_platform_ids[0] ?? "";

  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="item_id" value={item.id} />
      <section className="card space-y-3">
        <label className="field">
          <span>Preço de venda (€) *</span>
          <input
            name="sale_price"
            inputMode="decimal"
            required
            autoFocus
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            placeholder="0,00"
            className="input text-2xl font-semibold"
          />
        </label>
        <div className="grid grid-cols-2 gap-3">
          <label className="field">
            <span>Taxas (€)</span>
            <input name="fees" inputMode="decimal" value={fees} onChange={(e) => setFees(e.target.value)} className="input" />
          </label>
          <label className="field">
            <span>Portes pagos por ti (€)</span>
            <input
              name="shipping_cost"
              inputMode="decimal"
              value={shipping}
              onChange={(e) => setShipping(e.target.value)}
              className="input"
            />
          </label>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <label className="field">
            <span>Vendido em</span>
            <select name="platform_id" defaultValue={defaultPlatform} className="input">
              <option value="">—</option>
              {platforms.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </label>
          <label className="field">
            <span>Data</span>
            <input
              name="sale_date"
              type="date"
              required
              min={item.purchase_date}
              max={today()}
              defaultValue={item.sale_date ?? (today() < item.purchase_date ? item.purchase_date : today())}
              className="input"
            />
          </label>
        </div>
      </section>

      <section className="card flex items-center justify-between">
        <div>
          <p className="text-sm text-zinc-500">Lucro líquido</p>
          <p className="text-xs text-zinc-500">custo {money(cost)}</p>
        </div>
        <div className="text-right">
          <p className={`text-2xl font-bold ${profit >= 0 ? "text-emerald-600" : "text-red-600"}`}>{money(profit)}</p>
          {margin !== null && <p className="text-sm text-zinc-500">{margin.toFixed(0)}% sobre o custo</p>}
        </div>
      </section>

      {state?.error && <p className="alert-error">{state.error}</p>}

      <div className="flex gap-2">
        <Link href={`/items/${item.id}`} className="btn-secondary flex-1">
          Cancelar
        </Link>
        <button className="btn-primary flex-[2]" disabled={pending}>
          {pending ? "A guardar…" : "Confirmar venda"}
        </button>
      </div>
    </form>
  );
}
