import Link from "next/link";
import { notFound } from "next/navigation";
import { CatalogGrid } from "@/components/catalog/catalog-grid";
import { CatalogCard, StatsTiles } from "@/components/catalog/catalog-card";
import { EntityHeader } from "@/components/catalog/entity-header";
import { PriceChart } from "@/components/catalog/price-chart";
import { priceSeries, signedUrls, stats } from "@/lib/catalog";
import { requireUser } from "@/lib/supabase/server";
import type { ItemOverview } from "@/lib/types";

export default async function BrandPage({ params }: PageProps<"/catalogo/marca/[id]">) {
  const { id } = await params;
  const { supabase } = await requireUser();
  const { data: brand } = await supabase.from("brands").select("id, name, image_path").eq("id", id).maybeSingle();
  if (!brand) notFound();

  const [modelsRes, itemsRes, siblingsRes] = await Promise.all([
    supabase.from("models").select("id, name, image_path, variants(count)").eq("brand_id", id).order("name"),
    supabase.from("item_overview").select("*").eq("brand_id", id),
    supabase.from("brands").select("id, name").neq("id", id).order("name"),
  ]);
  const models = modelsRes.data ?? [];
  const items = (itemsRes.data ?? []) as ItemOverview[];
  const urls = await signedUrls(supabase, [brand.image_path, ...models.map((m) => m.image_path)]);
  const cards = models
    .map((m) => ({ m, s: stats(items.filter((i) => i.model_id === m.id)) }))
    .sort((a, b) => b.s.units - a.s.units || a.m.name.localeCompare(b.m.name));

  return (
    <div className="space-y-4">
      <Link href="/catalogo" className="text-sm text-zinc-500">← Catálogo</Link>
      <EntityHeader
        level="marca"
        id={brand.id}
        name={brand.name}
        photoUrl={brand.image_path ? urls.get(brand.image_path) : null}
        hasPhoto={Boolean(brand.image_path)}
        subtitle={`${models.length} ${models.length === 1 ? "modelo" : "modelos"}`}
        siblings={siblingsRes.data ?? []}
      />
      <StatsTiles stats={stats(items)} />
      <section className="card">
        <h2 className="mb-2 font-semibold">Compra e venda por mês</h2>
        <PriceChart points={priceSeries(items)} />
      </section>
      <h2 className="pt-2 font-semibold">Modelos</h2>
      <CatalogGrid>
        {cards.map(({ m, s }) => (
          <CatalogCard
            key={m.id}
            href={`/catalogo/modelo/${m.id}`}
            name={m.name}
            url={m.image_path ? urls.get(m.image_path) : null}
            stats={s}
            sub={`${(m.variants as unknown as { count: number }[])[0]?.count ?? 0} variantes`}
          />
        ))}
      </CatalogGrid>
    </div>
  );
}
