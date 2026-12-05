import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { STATE_LABELS, type ItemOverview } from "@/lib/types";

// Exporta todos os artigos para um ficheiro que o Excel abre diretamente (CSV com ; e BOM).
export async function GET() {
  const supabase = await createClient();
  const { data: claims } = await supabase.auth.getClaims();
  if (!claims?.claims?.sub) return NextResponse.json({ error: "Sem sessão" }, { status: 401 });

  const [{ data, error }, { data: platforms }] = await Promise.all([
    supabase.from("item_overview").select("*").order("purchase_date", { ascending: false }),
    supabase.from("platforms").select("id, name"),
  ]);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  const pname = new Map((platforms ?? []).map((p) => [p.id, p.name]));

  const cols: [string, (r: ItemOverview) => unknown][] = [
    ["Marca", (r) => r.brand_name],
    ["Modelo", (r) => r.model_name],
    ["Variante", (r) => r.variant_name],
    ["Categoria", (r) => r.category_name],
    ["Estado", (r) => STATE_LABELS[r.state] ?? r.state],
    ["Situação", (r) => (r.status === "vendido" ? "Vendido" : "Em stock")],
    ["Data de compra", (r) => r.purchase_date],
    ["Preço de compra (€)", (r) => r.purchase_price],
    ["Comprado em", (r) => r.purchase_platform_name],
    ["Preço anunciado (€)", (r) => r.asking_price],
    ["Anunciado em", (r) => r.listed_platform_ids.map((id) => pname.get(id)).filter(Boolean).join(", ")],
    ["Data de venda", (r) => r.sale_date],
    ["Preço de venda (€)", (r) => r.sale_price],
    ["Taxas (€)", (r) => r.fees],
    ["Portes (€)", (r) => r.shipping_cost],
    ["Vendido em", (r) => r.sale_platform_name],
    ["Lucro líquido (€)", (r) => r.net_profit],
    ["Notas", (r) => r.notes],
  ];

  const cell = (v: unknown) => {
    if (v === null || v === undefined) return "";
    if (typeof v === "number" || (typeof v === "string" && /^-?\d+(\.\d+)?$/.test(v) && v.length < 12)) {
      return String(v).replace(".", ","); // números à portuguesa
    }
    let s = String(v);
    if (/^[=+\-@]/.test(s)) s = `'${s}`; // evita fórmulas no Excel
    return /[;"\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };

  const lines = [
    cols.map(([h]) => h).join(";"),
    ...((data ?? []) as ItemOverview[]).map((r) => cols.map(([, f]) => cell(f(r))).join(";")),
  ];
  const today = new Date().toISOString().slice(0, 10);
  return new NextResponse("﻿" + lines.join("\r\n"), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="stock-${today}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
