"use client";

import Link from "next/link";
import { useState } from "react";
import { money, parseMoney } from "@/lib/format";
import type { Catalog } from "@/lib/types";

export type SoldRow = {
  brand_id: string;
  model_id: string;
  variant_id: string | null;
  purchase_price: number;
  sale_price: number;
  fees: number;
  shipping_cost: number;
  sale_date: string;
  purchase_date: string;
};

const same = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase();
const TARGET = 0.3; // margem-alvo para o preço máximo sugerido

export function Simulator({ catalog, sold }: { catalog: Catalog; sold: SoldRow[] }) {
  const [brand, setBrand] = useState("");
  const [model, setModel] = useState("");
  const [variant, setVariant] = useState("");
  const [price, setPrice] = useState("");

  const brandObj = catalog.brands.find((b) => same(b.name, brand));
  const models = brandObj ? catalog.models.filter((m) => m.brand_id === brandObj.id) : [];
  const modelObj = models.find((m) => same(m.name, model));
  const variants = modelObj ? catalog.variants.filter((v) => v.model_id === modelObj.id) : [];
  const variantObj = variants.find((v) => same(v.name, variant));

  // Usa o nível mais específico com vendas: variante → modelo → marca.
  const basis = (() => {
    const levels: { label: string; rows: SoldRow[] }[] = [];
    if (variantObj) levels.push({ label: `da variante ${variantObj.name}`, rows: sold.filter((r) => r.variant_id === variantObj.id) });
    if (modelObj) levels.push({ label: `do modelo ${modelObj.name}`, rows: sold.filter((r) => r.model_id === modelObj.id) });
    if (brandObj) levels.push({ label: `da marca ${brandObj.name}`, rows: sold.filter((r) => r.brand_id === brandObj.id) });
    return levels.find((l) => l.rows.length > 0) ?? null;
  })();

  const ask = parseMoney(price);
  const valid = ask !== null && !Number.isNaN(ask) && ask > 0;

  let result: null | {
    net: number; sale: number; costs: number; buy: number; n: number; days: number;
    profit: number; margin: number; maxPrice: number; min: number; max: number;
  } = null;
  if (basis && valid) {
    const rows = basis.rows;
    const avg = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / xs.length;
    const nets = rows.map((r) => Number(r.sale_price) - Number(r.fees) - Number(r.shipping_cost));
    const net = avg(nets);
    result = {
      net,
      sale: avg(rows.map((r) => Number(r.sale_price))),
      costs: avg(rows.map((r) => Number(r.fees) + Number(r.shipping_cost))),
      buy: avg(rows.map((r) => Number(r.purchase_price))),
      n: rows.length,
      days: Math.round(avg(rows.map((r) => (Date.parse(r.sale_date) - Date.parse(r.purchase_date)) / 86_400_000))),
      profit: net - ask!,
      margin: ((net - ask!) / ask!) * 100,
      maxPrice: net / (1 + TARGET),
      min: Math.min(...nets) - ask!,
      max: Math.max(...nets) - ask!,
    };
  }

  const verdict = result
    ? result.margin >= 30
      ? { text: "Bom negócio", cls: "bg-emerald-600 text-white" }
      : result.margin >= 10
        ? { text: "Margem curta", cls: "bg-amber-500 text-white" }
        : { text: "Não compensa", cls: "bg-rose-600 text-white" }
    : null;

  return (
    <div className="space-y-4">
      <section className="card space-y-3">
        <label className="field">
          <span>Marca</span>
          <input list="sim-brands" value={brand} onChange={(e) => { setBrand(e.target.value); setModel(""); setVariant(""); }} placeholder="ex: Osprey" autoComplete="off" className="input" />
          <datalist id="sim-brands">{catalog.brands.map((b) => <option key={b.id} value={b.name} />)}</datalist>
        </label>
        <label className="field">
          <span>Modelo</span>
          <input list="sim-models" value={model} onChange={(e) => { setModel(e.target.value); setVariant(""); }} placeholder="ex: Atmos AG 50" autoComplete="off" className="input" />
          <datalist id="sim-models">{models.map((m) => <option key={m.id} value={m.name} />)}</datalist>
        </label>
        <label className="field">
          <span>Variante <span className="font-normal text-zinc-500">(opcional)</span></span>
          <input list="sim-variants" value={variant} onChange={(e) => setVariant(e.target.value)} autoComplete="off" className="input" />
          <datalist id="sim-variants">{variants.map((v) => <option key={v.id} value={v.name} />)}</datalist>
        </label>
        <label className="field">
          <span>Quanto te pedem (€)</span>
          <input inputMode="decimal" value={price} onChange={(e) => setPrice(e.target.value)} placeholder="0,00" className="input text-2xl font-semibold" />
        </label>
      </section>

      {!brandObj && brand && <p className="alert-error">Ainda não tens vendas desta marca. O simulador usa o teu histórico.</p>}
      {brandObj && !basis && <p className="alert-error">Ainda não vendeste nada desta marca, por isso não há histórico para comparar.</p>}

      {result && verdict && (
        <section className="card space-y-3">
          <div className="flex items-center justify-between">
            <span className={`chip ${verdict.cls}`}>{verdict.text}</span>
            <span className="text-xs text-zinc-500">
              com base em {result.n} {result.n === 1 ? "venda" : "vendas"} {basis!.label}
            </span>
          </div>
          <p className="text-lg">
            Com base nas tuas vendas anteriores, este artigo dá-te uma margem estimada de{" "}
            <b className={result.margin >= 0 ? "text-emerald-700 dark:text-emerald-400" : "text-rose-600"}>{result.margin.toFixed(0)}%</b>{" "}
            ({money(result.profit)} de lucro).
          </p>
          <dl className="grid grid-cols-2 gap-y-1 text-sm">
            <dt className="text-zinc-500">Vendes em média por</dt><dd className="text-right">{money(result.sale)}</dd>
            <dt className="text-zinc-500">Taxas e portes médios</dt><dd className="text-right">− {money(result.costs)}</dd>
            <dt className="text-zinc-500">Pagavas</dt><dd className="text-right">− {money(ask)}</dd>
            <dt className="text-zinc-500">Intervalo de lucro</dt><dd className="text-right">{money(result.min)} a {money(result.max)}</dd>
            <dt className="text-zinc-500">Costumas pagar</dt><dd className="text-right">{money(result.buy)}</dd>
            <dt className="text-zinc-500">Tempo médio até vender</dt><dd className="text-right">{result.days} dias</dd>
          </dl>
          <p className="alert-ok">
            Para ganhares pelo menos {TARGET * 100}%, não pagues mais de <b>{money(result.maxPrice)}</b>.
          </p>
          {modelObj && (
            <Link href={`/catalogo/modelo/${modelObj.id}`} className="block text-center text-sm text-zinc-500 underline">
              Ver histórico deste modelo
            </Link>
          )}
        </section>
      )}
    </div>
  );
}
