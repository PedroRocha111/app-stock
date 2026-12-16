import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import type { ItemOverview } from "@/lib/types";

// Exporta todos os artigos para um ficheiro que o Excel abre diretamente (CSV com ; e BOM).
export async function GET() {
  const supabase = await createClient();
  const { data: claims } = await supabase.auth.getClaims();
  if (!claims?.claims?.sub) return NextResponse.json({ error: "Sem sessão" }, { status: 401 });

  const { data, error } = await supabase.from("item_overview").select("*").order("purchase_date", { ascending: false });
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  // Só o essencial: o que é, quanto custou, quanto rendeu.
  const cols: [string, (r: ItemOverview) => unknown][] = [
    ["Artigo", (r) => [r.brand_name, r.model_name, r.variant_name].filter(Boolean).join(" ")],
    ["Categoria", (r) => r.category_name],
    ["Situação", (r) => (r.status === "vendido" ? "Vendido" : "Em stock")],
    ["Data de compra", (r) => r.purchase_date],
    ["Preço de compra (€)", (r) => r.purchase_price],
    ["Data de venda", (r) => r.sale_date],
    ["Preço de venda (€)", (r) => r.sale_price],
    ["Lucro (€)", (r) => r.net_profit],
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
