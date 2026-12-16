import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ItemForm } from "@/components/item-form";
import { getCatalog, getItem } from "@/lib/data";
import { requireUser } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Editar artigo" };

export default async function EditItemPage({ params }: PageProps<"/items/[id]/edit">) {
  const { id } = await params;
  const { supabase } = await requireUser();
  const [item, catalog] = await Promise.all([getItem(supabase, id), getCatalog(supabase)]);
  if (!item) notFound();
  const photoUrl = item.image_path
    ? (await supabase.storage.from("fotos").createSignedUrl(item.image_path, 3600)).data?.signedUrl ?? null
    : null;
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Editar artigo</h1>
      <ItemForm catalog={catalog} item={item} photoUrl={photoUrl} />
    </div>
  );
}
