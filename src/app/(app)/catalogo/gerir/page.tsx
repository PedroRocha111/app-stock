import type { Metadata } from "next";
import Link from "next/link";
import { CategoryRow } from "@/components/catalog/category-row";
import { EntityRow } from "@/components/catalog/entity-row";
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

  // Os que não têm artigos aparecem primeiro: são os que normalmente foram criados por engano.
  const sortRows = <T extends { items: number; name: string }>(rows: T[]) =>
    rows.sort((a, b) => Number(a.items > 0) - Number(b.items > 0) || a.name.localeCompare(b.name));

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
  const level = tipo === "marcas" ? "marca" : tipo === "modelos" ? "modelo" : "variante";

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold">Gerir catálogo</h1>
        <p className="text-sm text-zinc-500">Apaga marcas, modelos, variantes ou categorias que criaste por engano.</p>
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
              {(catsRes.data ?? []).map((c) => (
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
        <>
          <p className="text-xs text-zinc-500">
            Só dá para apagar o que não tem artigos. Se tiver, abre-o e usa &ldquo;Juntar&rdquo; para passar os artigos para o certo.
          </p>
          <ul className="space-y-2">
            {sortRows(rows).map((r) => (
              <EntityRow key={r.id} level={level} {...r} />
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
