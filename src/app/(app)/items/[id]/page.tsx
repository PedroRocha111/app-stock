import Link from "next/link";
import { notFound } from "next/navigation";
import { deleteItem, undoSale } from "@/app/actions";
import { getCatalog, getItem } from "@/lib/data";
import { date, itemTitle, marginPct, money } from "@/lib/format";
import { requireUser } from "@/lib/supabase/server";
import { STATE_LABELS, STATUS_LABELS } from "@/lib/types";

export default async function ItemPage({ params }: PageProps<"/items/[id]">) {
  const { id } = await params;
  const { supabase } = await requireUser();
  const [item, catalog] = await Promise.all([getItem(supabase, id), getCatalog(supabase)]);
  if (!item) notFound();

  const sold = item.status === "vendido";
  const listed = catalog.platforms.filter((p) => item.listed_platform_ids.includes(p.id));
  const profit = Number(item.net_profit ?? 0);
  const margin = sold ? marginPct(profit, Number(item.purchase_price)) : null;
  const photoUrl = item.image_path
    ? (await supabase.storage.from("fotos").createSignedUrl(item.image_path, 3600)).data?.signedUrl ?? null
    : null;

  return (
    <div className="space-y-4">
      {photoUrl && (
        // eslint-disable-next-line @next/next/no-img-element -- link assinado e temporário do Supabase
        <img src={photoUrl} alt="" className="aspect-[4/3] w-full rounded-xl object-cover ring-1 ring-black/10" />
      )}
      <div>
        <h1 className="mt-1 text-2xl font-bold">{itemTitle(item)}</h1>
        <div className="mt-2 flex flex-wrap gap-1">
          <span
            className={`chip ${sold ? "bg-emerald-600 text-white" : "bg-zinc-200 dark:bg-zinc-800"}`}
          >
            {STATUS_LABELS[item.status]}
          </span>
          <span className="chip bg-zinc-100 dark:bg-zinc-800">{STATE_LABELS[item.state]}</span>
          {item.category_name && <span className="chip bg-zinc-100 dark:bg-zinc-800">{item.category_name}</span>}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2">
        {sold ? (
          <Link href={`/items/${item.id}/sell`} className="btn-secondary">
            Editar venda
          </Link>
        ) : (
          <Link href={`/items/${item.id}/sell`} className="btn-primary">
            Marcar vendido
          </Link>
        )}
        <Link href={`/items/${item.id}/edit`} className="btn-secondary">
          Editar
        </Link>
      </div>

      {sold && (
        <section className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-zinc-500">Lucro líquido</p>
              <p className={`text-3xl font-bold ${profit >= 0 ? "text-emerald-600" : "text-red-600"}`}>{money(profit)}</p>
            </div>
            {margin !== null && <p className="text-lg font-semibold text-zinc-500">{margin.toFixed(0)}%</p>}
          </div>
          <dl className="mt-3 grid grid-cols-2 gap-y-1 text-sm">
            <dt className="text-zinc-500">Vendido por</dt>
            <dd className="text-right">{money(item.sale_price)}</dd>
            <dt className="text-zinc-500">Taxas</dt>
            <dd className="text-right">− {money(item.fees)}</dd>
            <dt className="text-zinc-500">Portes</dt>
            <dd className="text-right">− {money(item.shipping_cost)}</dd>
            <dt className="text-zinc-500">Custo</dt>
            <dd className="text-right">− {money(item.purchase_price)}</dd>
            <dt className="text-zinc-500">Onde</dt>
            <dd className="text-right">{item.sale_platform_name ?? "—"}</dd>
            <dt className="text-zinc-500">Quando</dt>
            <dd className="text-right">{date(item.sale_date)}</dd>
          </dl>
        </section>
      )}

      <section className="card">
        <h2 className="mb-2 font-semibold">Compra</h2>
        <dl className="grid grid-cols-2 gap-y-1 text-sm">
          <dt className="text-zinc-500">Preço</dt>
          <dd className="text-right font-medium">{money(item.purchase_price)}</dd>
          <dt className="text-zinc-500">Data</dt>
          <dd className="text-right">{date(item.purchase_date)}</dd>
          <dt className="text-zinc-500">Onde</dt>
          <dd className="text-right">{item.purchase_platform_name ?? "—"}</dd>
          {!sold && (
            <>
              <dt className="text-zinc-500">Preço anunciado</dt>
              <dd className="text-right">{money(item.asking_price)}</dd>
            </>
          )}
          <dt className="text-zinc-500">Anunciado em</dt>
          <dd className="text-right">{listed.length ? listed.map((p) => p.name).join(", ") : "—"}</dd>
        </dl>
        {item.notes && <p className="mt-3 text-sm whitespace-pre-wrap text-zinc-600 dark:text-zinc-400">{item.notes}</p>}
      </section>

      <Link href={`/catalogo/modelo/${item.model_id}`} className="card flex items-center justify-between">
        <span>
          <span className="block font-semibold">Histórico deste modelo</span>
          <span className="text-sm text-zinc-500">Todas as unidades de {item.brand_name} {item.model_name}</span>
        </span>
        <span aria-hidden>→</span>
      </Link>

      <div className="space-y-2 pt-4">
        {sold && (
          <form action={undoSale}>
            <input type="hidden" name="item_id" value={item.id} />
            <button className="btn-secondary w-full">Anular venda (voltar ao stock)</button>
          </form>
        )}
        <details className="text-center">
          <summary className="cursor-pointer text-sm text-red-600">Apagar artigo</summary>
          <form action={deleteItem} className="mt-2">
            <input type="hidden" name="item_id" value={item.id} />
            <button className="btn-danger w-full">Sim, apagar definitivamente</button>
          </form>
        </details>
      </div>
    </div>
  );
}
