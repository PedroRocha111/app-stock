import Link from "next/link";
import { notFound } from "next/navigation";
import { CatalogGrid } from "@/components/catalog/catalog-grid";
import { CatalogCard, StatsTiles } from "@/components/catalog/catalog-card";
import { EntityHeader } from "@/components/catalog/entity-header";
import { PriceChart } from "@/components/catalog/price-chart";
import { SameItems } from "@/components/catalog/same-items";
import { ItemCard } from "@/components/item-card";
import { getCatalog } from "@/lib/data";
import { priceSeries, signedUrls, stats } from "@/lib/catalog";
import { requireUser } from "@/lib/supabase/server";
import type { ItemOverview } from "@/lib/types";

export default async function ModelPage({ params }: PageProps<"/catalogo/modelo/[id]">) {
  const { id } = await params;
  const { supabase } = await requireUser();
  const { data: model } = await supabase
    .from("models")
    .select("id, name, image_path, brand_id, brands(name)")
    .eq("id", id)
    .maybeSingle();
  if (!model) notFound();
  const brandName = (model.brands as unknown as { name: string } | null)?.name ?? "";

  const [variantsRes, itemsRes, siblingsRes, catalog] = await Promise.all([
    supabase.from("variants").select("id, name, image_path").eq("model_id", id).order("name"),
    supabase.from("item_overview").select("*").eq("model_id", id).order("purchase_date", { ascending: false }),
    supabase.from("models").select("id, name").eq("brand_id", model.brand_id).neq("id", id).order("name"),
    getCatalog(supabase),
  ]);
  const variants = variantsRes.data ?? [];
  const items = (itemsRes.data ?? []) as ItemOverview[];
  const urls = await signedUrls(supabase, [model.image_path, ...variants.map((v) => v.image_path)]);
  const noVariant = items.filter((i) => !i.variant_id);
  const platformMap = new Map(catalog.platforms.map((p) => [p.id, p]));

  return (
    <div className="space-y-4">
      <Link href={`/catalogo/marca/${model.brand_id}`} className="text-sm text-zinc-500">← {brandName}</Link>
      <EntityHeader
        level="modelo"
        id={model.id}
        name={model.name}
        photoUrl={model.image_path ? urls.get(model.image_path) : null}
        hasPhoto={Boolean(model.image_path)}
        subtitle={`${brandName} · ${variants.length} variantes`}
        siblings={siblingsRes.data ?? []}
      />
      <StatsTiles stats={stats(items)} />
      <section className="card">
        <h2 className="mb-2 font-semibold">Compra e venda por mês</h2>
        <PriceChart points={priceSeries(items)} />
      </section>
      <SameItems items={items} byVariant={true} />
      {variants.length > 0 && (
        <>
          <h2 className="pt-2 font-semibold">Variantes</h2>
          <CatalogGrid>
            {variants.map((v) => (
              <CatalogCard
                key={v.id}
                href={`/catalogo/variante/${v.id}`}
                name={v.name}
                url={v.image_path ? urls.get(v.image_path) : null}
                stats={stats(items.filter((i) => i.variant_id === v.id))}
              />
            ))}
          </CatalogGrid>
        </>
      )}
      {noVariant.length > 0 && (
        <>
          <h2 className="pt-2 font-semibold">{variants.length ? "Artigos sem variante" : "Artigos"}</h2>
          <ul className="space-y-2">
            {noVariant.map((item) => (
              <li key={item.id}><ItemCard item={item} platforms={platformMap} /></li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
