import Link from "next/link";
import { date, itemTitle, money } from "@/lib/format";
import { STATE_LABELS, type ItemOverview, type Platform } from "@/lib/types";

export function ItemCard({ item, platforms, photoUrl }: { item: ItemOverview; platforms: Map<string, Platform>; photoUrl?: string }) {
  const sold = item.status === "vendido";
  const listed = item.listed_platform_ids.map((id) => platforms.get(id)?.name).filter(Boolean);

  return (
    <Link href={`/items/${item.id}`} className="card flex items-start justify-between gap-3 active:scale-[.99]">
      {photoUrl && (
        // eslint-disable-next-line @next/next/no-img-element -- link assinado e temporário do Supabase
        <img src={photoUrl} alt="" loading="lazy" className="h-14 w-14 shrink-0 rounded-lg object-cover ring-1 ring-black/10" />
      )}
      <div className="min-w-0 flex-1">
        <p className="truncate font-semibold">{itemTitle(item)}</p>
        <p className="mt-0.5 text-sm text-zinc-500">
          {[item.category_name, STATE_LABELS[item.state]].filter(Boolean).join(" · ")}
        </p>
        <div className="mt-2 flex flex-wrap gap-1">
          {sold ? (
            <span className="chip bg-emerald-50 py-0.5 text-xs text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
              Vendido {item.sale_platform_name ? `na ${item.sale_platform_name}` : ""} · {date(item.sale_date)}
            </span>
          ) : listed.length ? (
            listed.map((n) => (
              <span key={n} className="chip border border-zinc-300 py-0.5 text-xs text-zinc-700 dark:border-zinc-700 dark:text-zinc-300">
                {n}
              </span>
            ))
          ) : (
            <span className="chip border border-dashed border-zinc-400 py-0.5 text-xs text-zinc-500">
              Por anunciar
            </span>
          )}
        </div>
      </div>
      <div className="shrink-0 text-right">
        {sold ? (
          <>
            <p className="font-semibold">{money(item.sale_price)}</p>
            <p className={`text-sm font-medium ${Number(item.net_profit) >= 0 ? "text-emerald-600" : "text-red-600"}`}>
              {Number(item.net_profit) >= 0 ? "+" : ""}
              {money(item.net_profit)}
            </p>
          </>
        ) : (
          <>
            <p className="font-semibold">{money(item.purchase_price)}</p>
            <p className="text-xs text-zinc-500">pago</p>
            {item.asking_price !== null && <p className="text-sm text-zinc-600 dark:text-zinc-400">pedes {money(item.asking_price)}</p>}
          </>
        )}
      </div>
    </Link>
  );
}
