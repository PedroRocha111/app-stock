import Link from "next/link";
import { redirect } from "next/navigation";
import { ItemCard } from "@/components/item-card";
import { ListControls } from "@/components/list-controls";
import { SelectableItems } from "@/components/selectable-items";
import { getCatalog } from "@/lib/data";
import { signedUrls } from "@/lib/catalog";
import { money } from "@/lib/format";
import { matchItems } from "@/lib/search";
import { requireUser } from "@/lib/supabase/server";
import type { ItemOverview } from "@/lib/types";

const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";

/** Stock: só os artigos que ainda tens para vender. */
export default async function StockPage({ searchParams }: PageProps<"/">) {
  const sp = await searchParams;
  // Endereços antigos (antes de Vendas ter página própria).
  if (one(sp.status) === "vendido") redirect("/vendas");
  const fase = ["por_anunciar", "a_venda"].includes(one(sp.fase)) ? one(sp.fase) : "";
  const q = one(sp.q).trim();

  const { supabase } = await requireUser();
  const [catalog, res, anyRes] = await Promise.all([
    getCatalog(supabase),
    supabase.from("item_overview").select("*").eq("status", "em_stock").order("created_at", { ascending: false }),
    supabase.from("items").select("id", { count: "exact", head: true }),
  ]);
  if (res.error) throw new Error(res.error.message);

  const inStock = (res.data ?? []) as ItemOverview[];
  const listed = (i: ItemOverview) => i.listed_platform_ids.length > 0;
  const toList = inStock.filter((i) => !listed(i)).length;
  const invested = inStock.reduce((a, i) => a + Number(i.purchase_price), 0);

  const shown = matchItems(
    inStock.filter((i) => (fase === "por_anunciar" ? !listed(i) : fase === "a_venda" ? listed(i) : true)),
    q,
  );
  const platformMap = new Map(catalog.platforms.map((p) => [p.id, p]));
  const photos = await signedUrls(supabase, shown.map((i) => i.image_path ?? null));

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Stock</h1>

      <section className="card flex items-center justify-between">
        <div>
          <p className="text-xs text-zinc-500">Em stock</p>
          <p className="text-2xl font-bold tabular-nums">
            {inStock.length} {inStock.length === 1 ? "artigo" : "artigos"}
          </p>
        </div>
        <div className="text-right">
          <p className="text-xs text-zinc-500">Investido</p>
          <p className="text-2xl font-bold tabular-nums">{money(invested)}</p>
        </div>
      </section>

      <ListControls
        q={q}
        chipParam="fase"
        active={fase}
        chips={[
          { value: "", label: "Todos" },
          { value: "por_anunciar", label: `Por anunciar · ${toList}` },
          { value: "a_venda", label: `À venda · ${inStock.length - toList}` },
        ]}
      />

      {shown.length === 0 ? (
        <div className="card py-10 text-center text-zinc-500">
          {(anyRes.count ?? 0) === 0 ? (
            <>
              <p className="mb-4">Ainda não tens artigos. Começa por adicionar o primeiro!</p>
              <Link href="/items/new" className="btn-primary">
                + Adicionar ao stock
              </Link>
            </>
          ) : inStock.length === 0 ? (
            <p>Vendeste tudo! Não tens nada em stock.</p>
          ) : (
            <p>Nenhum artigo corresponde a esta pesquisa.</p>
          )}
        </div>
      ) : (
        <SelectableItems
          entries={shown.map((item) => ({
            id: item.id,
            node: <ItemCard item={item} platforms={platformMap} photoUrl={item.image_path ? photos.get(item.image_path) : undefined} />,
          }))}
        />
      )}
    </div>
  );
}
