import type { Metadata } from "next";
import Link from "next/link";
import { Simulator, type SoldRow } from "@/components/simulator";
import { getCatalog } from "@/lib/data";
import { requireUser } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Simular compra" };

export default async function SimulatorPage() {
  const { supabase } = await requireUser();
  const [catalog, { data }] = await Promise.all([
    getCatalog(supabase),
    supabase
      .from("item_overview")
      .select("brand_id, model_id, variant_id, purchase_price, sale_price, fees, shipping_cost, sale_date, purchase_date")
      .eq("status", "vendido"),
  ]);
  return (
    <div className="space-y-4">
      <div>
        <Link href="/" className="text-sm text-zinc-500">← Stock</Link>
        <h1 className="mt-1 text-2xl font-bold">Simular compra</h1>
        <p className="text-sm text-zinc-500">
          Antes de fechares negócio, vê a margem que o teu histórico de vendas prevê para este artigo.
        </p>
      </div>
      <Simulator catalog={catalog} sold={(data ?? []) as SoldRow[]} />
    </div>
  );
}
