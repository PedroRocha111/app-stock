import type { Metadata } from "next";
import Link from "next/link";
import { CatalogGrid } from "@/components/catalog/catalog-grid";
import { CatalogCard } from "@/components/catalog/catalog-card";
import { signedUrls, stats } from "@/lib/catalog";
import { requireUser } from "@/lib/supabase/server";
import type { ItemOverview } from "@/lib/types";

export const metadata: Metadata = { title: "Catálogo" };

export default async function CatalogPage() {
  const { supabase } = await requireUser();
  const [brandsRes, modelsRes, itemsRes] = await Promise.all([
    supabase.from("brands").select("id, name, image_path").order("name"),
    supabase.from("models").select("id, brand_id"),
    supabase.from("item_overview").select("*"),
  ]);
  const brands = brandsRes.data ?? [];
  const items = (itemsRes.data ?? []) as ItemOverview[];
  const urls = await signedUrls(supabase, brands.map((b) => b.image_path));
  const modelCount = (id: string) => (modelsRes.data ?? []).filter((m) => m.brand_id === id).length;

  const cards = brands
    .map((b) => ({ b, s: stats(items.filter((i) => i.brand_id === b.id)) }))
    .sort((x, y) => y.s.units - x.s.units || x.b.name.localeCompare(y.b.name));

  return (
    <div className="space-y-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Catálogo</h1>
          <p className="text-sm text-zinc-500">Marca → modelo → variante. Toca para ir mais ao pormenor.</p>
        </div>
        <Link href="/catalogo/gerir" className="chip shrink-0 ring-1 ring-black/10 dark:ring-white/15">
          <svg viewBox="0 0 24 24" className="mr-1 inline h-4 w-4 align-[-3px]" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" aria-hidden>
            <path d="M4 7h16M4 12h16M4 17h10" />
          </svg>
          Gerir
        </Link>
      </div>
      {cards.length === 0 ? (
        <div className="card py-10 text-center text-zinc-500">As marcas aparecem aqui quando adicionares artigos ao stock.</div>
      ) : (
        <CatalogGrid>
          {cards.map(({ b, s }) => (
            <CatalogCard
              key={b.id}
              href={`/catalogo/marca/${b.id}`}
              name={b.name}
              url={b.image_path ? urls.get(b.image_path) : null}
              stats={s}
              sub={`${modelCount(b.id)} ${modelCount(b.id) === 1 ? "modelo" : "modelos"}`}
            />
          ))}
        </CatalogGrid>
      )}
    </div>
  );
}
