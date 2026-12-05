import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SellForm } from "@/components/sell-form";
import { getCatalog, getItem } from "@/lib/data";
import { itemTitle } from "@/lib/format";
import { requireUser } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Marcar como vendido" };

export default async function SellItemPage({ params }: PageProps<"/items/[id]/sell">) {
  const { id } = await params;
  const { supabase } = await requireUser();
  const [item, catalog] = await Promise.all([getItem(supabase, id), getCatalog(supabase)]);
  if (!item) notFound();
  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold">{item.sale_id ? "Editar venda" : "Marcar como vendido"}</h1>
        <p className="text-zinc-500">{itemTitle(item)}</p>
      </div>
      <SellForm item={item} platforms={catalog.platforms} />
    </div>
  );
}
