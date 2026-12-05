const eur = new Intl.NumberFormat("pt-PT", { style: "currency", currency: "EUR" });

export function money(value: number | string | null | undefined) {
  if (value === null || value === undefined || value === "") return "—";
  return eur.format(Number(value));
}

export function date(value: string | null | undefined) {
  if (!value) return "—";
  const [y, m, d] = value.slice(0, 10).split("-");
  return `${d}/${m}/${y}`;
}

export function today() {
  return new Date().toISOString().slice(0, 10);
}

export function itemTitle(i: { brand_name: string; model_name: string; variant_name?: string | null }) {
  return [i.brand_name, i.model_name, i.variant_name].filter(Boolean).join(" · ");
}

/** Valor máximo aceite num preço (proteção contra valores absurdos ou manipulados). */
export const MAX_PRICE = 1_000_000;

/** Aceita "12,50" ou "12.50". Devolve null se vazio e NaN se inválido, negativo ou acima do máximo. */
export function parseMoney(raw: FormDataEntryValue | null): number | null {
  if (raw === null) return null;
  const s = String(raw).trim().replace(/\s/g, "").replace("€", "").replace(",", ".");
  if (s === "") return null;
  const n = Number(s);
  return Number.isFinite(n) && n >= 0 && n <= MAX_PRICE ? Math.round(n * 100) / 100 : NaN;
}

export function marginPct(profit: number, cost: number) {
  if (!cost) return null;
  return (profit / cost) * 100;
}
