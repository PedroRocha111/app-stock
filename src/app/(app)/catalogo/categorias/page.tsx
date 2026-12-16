import type { Metadata } from "next";
import { CategoryRow } from "@/components/catalog/category-row";
import { requireUser } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Categorias" };

export default async function CategoriesPage() {
  const { supabase } = await requireUser();
  const [catsRes, modelsRes, itemsRes] = await Promise.all([
    supabase.from("categories").select("id, name").order("name"),
    supabase.from("models").select("category_id"),
    supabase.from("item_overview").select("category_id"),
  ]);
  const cats = catsRes.data ?? [];
  const count = (rows: { category_id: string | null }[] | null, id: string) =>
    (rows ?? []).filter((r) => r.category_id === id).length;

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold">Categorias</h1>
        <p className="text-sm text-zinc-500">
          Muda o nome ou apaga categorias criadas por engano. Ao apagar, nenhum artigo é apagado: os modelos ficam apenas sem
          categoria.
        </p>
      </div>
      {cats.length === 0 ? (
        <div className="card py-10 text-center text-zinc-500">Ainda não tens categorias. Aparecem quando as escreves num artigo.</div>
      ) : (
        <ul className="space-y-2">
          {cats.map((c) => (
            <CategoryRow key={c.id} id={c.id} name={c.name} models={count(modelsRes.data, c.id)} items={count(itemsRes.data, c.id)} />
          ))}
        </ul>
      )}
    </div>
  );
}
