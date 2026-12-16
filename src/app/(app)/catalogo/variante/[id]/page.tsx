import Link from "next/link";
import { notFound } from "next/navigation";
import { StatsTiles } from "@/components/catalog/catalog-card";
import { EntityHeader } from "@/components/catalog/entity-header";
import { PriceChart } from "@/components/catalog/price-chart";
import { SameItems } from "@/components/catalog/same-items";
import { ItemCard } from "@/components/item-card";
import { getCatalog } from "@/lib/data";
import { priceSeries, signedUrls, stats } from "@/lib/catalog";
import { requireUser } from "@/lib/supabase/server";
import type { ItemOverview } from "@/lib/types";

export default async function VariantPage({ params }: PageProps<"/catalogo/variante/[id]">) {
  const { id } = await params;
  const { supabase } = await requireUser();
  const { data: variant } = await supabase
    .from("variants")
    .select("id, name, image_path, model_id, models(name, brands(name))")
    .eq("id", id)
    .maybeSingle();
  if (!variant) notFound();
  const m = variant.models as unknown as { name: string; brands: { name: string } | null } | null;
  const modelLabel = [m?.brands?.name, m?.name].filter(Boolean).join(" ");

  const [itemsRes, siblingsRes, catalog] = await Promise.all([
    supabase.from("item_overview").select("*").eq("variant_id", id).order("purchase_date", { ascending: false }),
    supabase.from("variants").select("id, name").eq("model_id", variant.model_id).neq("id", id).order("name"),
    getCatalog(supabase),
  ]);
  const items = (itemsRes.data ?? []) as ItemOverview[];
  const urls = await signedUrls(supabase, [variant.image_path]);
  const platformMap = new Map(catalog.platforms.map((p) => [p.id, p]));

  return (
    <div className="space-y-4">
      <Link href={`/catalogo/modelo/${variant.model_id}`} className="text-sm text-zinc-500">← {modelLabel}</Link>
      <EntityHeader
        level="variante"
        id={variant.id}
        name={variant.name}
        photoUrl={variant.image_path ? urls.get(variant.image_path) : null}
        hasPhoto={Boolean(variant.image_path)}
        subtitle={modelLabel}
        siblings={siblingsRes.data ?? []}
      />
      <StatsTiles stats={stats(items)} />
      <section className="card">
        <h2 className="mb-2 font-semibold">Compra e venda por mês</h2>
        <PriceChart points={priceSeries(items)} />
      </section>
      <SameItems items={items} byVariant={false} />
      <h2 className="pt-2 font-semibold">Artigos</h2>
      <ul className="space-y-2">
        {items.map((item) => (
          <li key={item.id}><ItemCard item={item} platforms={platformMap} /></li>
        ))}
      </ul>
    </div>
  );
}
