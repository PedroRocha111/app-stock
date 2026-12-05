import type { Metadata } from "next";
import { ItemForm } from "@/components/item-form";
import { getCatalog } from "@/lib/data";
import { requireUser } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Adicionar ao stock" };

export default async function NewItemPage() {
  const { supabase } = await requireUser();
  const catalog = await getCatalog(supabase);
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Adicionar ao stock</h1>
      <ItemForm catalog={catalog} />
    </div>
  );
}
