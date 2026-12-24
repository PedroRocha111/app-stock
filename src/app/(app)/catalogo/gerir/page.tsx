import type { Metadata } from "next";
import Link from "next/link";
import { CategoryRow } from "@/components/catalog/category-row";
import { ManageList } from "@/components/catalog/manage-list";
import { requireUser } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Gerir catálogo" };

const TABS = [
  { value: "marcas", label: "Marcas" },
  { value: "modelos", label: "Modelos" },
  { value: "variantes", label: "Variantes" },
  { value: "categorias", label: "Categorias" },
] as const;

const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";

export default async function ManageCatalogPage({ searchParams }: PageProps<"/catalogo/gerir">) {
  const sp = await searchParams;
  const tipo = TABS.some((t) => t.value === one(sp.tipo)) ? one(sp.tipo) : "marcas";
  const { supabase } = await requireUser();
  const [brandsRes, modelsRes, variantsRes, catsRes, itemsRes] = await Promise.all([
    supabase.from("brands").select("id, name").order("name"),
    supabase.from("models").select("id, name, brand_id, category_id").order("name"),
    supabase.from("variants").select("id, name, model_id").order("name"),
    supabase.from("categories").select("id, name").order("name"),
    supabase.from("item_overview").select("brand_id, model_id, variant_id, category_id"),
  ]);
  const brands = brandsRes.data ?? [];
  const models = modelsRes.data ?? [];
  const variants = variantsRes.data ?? [];
  const items = itemsRes.data ?? [];
  const brandName = new Map(brands.map((b) => [b.id, b.name]));
  const modelById = new Map(models.map((m) => [m.id, m]));
  const n = (key: "brand_id" | "model_id" | "variant_id" | "category_id", id: string) => items.filter((i) => i[key] === id).length;
  const plural = (k: number, one: string, many: string) => `${k} ${k === 1 ? one : many}`;

  // Por ordem alfabética (sem ligar a maiúsculas nem acentos).
  const sortRows = <T extends { name: string; sub: string }>(rows: T[]) =>
    rows.sort((a, b) => a.name.localeCompare(b.name, "pt", { sensitivity: "base" }) || a.sub.localeCompare(b.sub, "pt", { sensitivity: "base" }));

  const rows =
    tipo === "marcas"
      ? brands.map((b) => {
          const k = models.filter((m) => m.brand_id === b.id).length;
          return { id: b.id, name: b.name, sub: plural(k, "modelo", "modelos"), items: n("brand_id", b.id), href: `/catalogo/marca/${b.id}` };
        })
      : tipo === "modelos"
        ? models.map((m) => ({ id: m.id, name: m.name, sub: brandName.get(m.brand_id) ?? "", items: n("model_id", m.id), href: `/catalogo/modelo/${m.id}` }))
        : variants.map((v) => {
            const m = modelById.get(v.model_id);
            return { id: v.id, name: v.name, sub: [m && brandName.get(m.brand_id), m?.name].filter(Boolean).join(" "), items: n("variant_id", v.id), href: `/catalogo/variante/${v.id}` };
          });
  // Quantas marcas/modelos/variantes não têm nenhum artigo (para o botão "Limpar").
  const usedModels = new Set(items.map((i) => i.model_id));
  const usedVariants = new Set(items.map((i) => i.variant_id));
  const usedBrands = new Set(items.map((i) => i.brand_id));
  const emptyBrands = new Set(brands.filter((b) => !usedBrands.has(b.id)).map((b) => b.id));
  const emptyModels = new Set(models.filter((m) => !usedModels.has(m.id) && !emptyBrands.has(m.brand_id)).map((m) => m.id));
  const orphans =
    emptyBrands.size +
    emptyModels.size +
    variants.filter((v) => {
      const m = modelById.get(v.model_id);
      return !usedVariants.has(v.id) && !emptyModels.has(v.model_id) && !(m && emptyBrands.has(m.brand_id));
    }).length;
  const level = tipo === "marcas" ? "marca" : tipo === "modelos" ? "modelo" : "variante";

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold">Gerir catálogo</h1>
        <p className="text-sm text-zinc-500">Escolhe as que criaste por engano e apaga várias de uma vez. As que ficam sem artigos são apagadas sozinhas.</p>
        <p className="mt-1 text-sm text-zinc-500">
          Queres apagar tudo o que é de teste de uma vez?{" "}
          <Link href="/perfil#comecar-do-zero" className="font-medium text-ink underline">
            Começar do zero
          </Link>
        </p>
      </div>

      <div className="grid grid-cols-4 gap-1 rounded-2xl bg-black/5 p-1 dark:bg-white/10">
        {TABS.map((t) => (
          <Link
            key={t.value}
            href={`/catalogo/gerir?tipo=${t.value}`}
            replace
            scroll={false}
            className={`rounded-xl py-2 text-center text-sm font-semibold ${tipo === t.value ? "bg-card shadow-sm" : "text-zinc-500"}`}
          >
            {t.label}
          </Link>
        ))}
      </div>

      {tipo === "categorias" ? (
        (catsRes.data ?? []).length === 0 ? (
          <div className="card py-10 text-center text-zinc-500">Ainda não tens categorias.</div>
        ) : (
          <>
            <p className="text-xs text-zinc-500">Ao apagar uma categoria nenhum artigo é apagado: os modelos ficam só sem categoria.</p>
            <ul className="space-y-2">
              {[...(catsRes.data ?? [])].sort((a, b) => a.name.localeCompare(b.name, "pt", { sensitivity: "base" })).map((c) => (
                <CategoryRow
                  key={c.id}
                  id={c.id}
                  name={c.name}
                  models={models.filter((m) => m.category_id === c.id).length}
                  items={n("category_id", c.id)}
                />
              ))}
            </ul>
          </>
        )
      ) : rows.length === 0 ? (
        <div className="card py-10 text-center text-zinc-500">Ainda não há nada aqui.</div>
      ) : (
        <ManageList key={tipo} level={level} rows={sortRows(rows)} orphans={orphans} />
      )}
    </div>
  );
}
