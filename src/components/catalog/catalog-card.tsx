import Link from "next/link";
import { money } from "@/lib/format";
import type { Stats } from "@/lib/catalog";
import { Photo } from "./photo";

export function CatalogCard({ href, name, url, stats, sub }: { href: string; name: string; url?: string | null; stats: Stats; sub?: string }) {
  return (
    <Link href={href} className="card flex flex-col gap-2 p-2 active:scale-[.99] group-data-[compact=true]:gap-1 group-data-[compact=true]:p-1">
      <div className="aspect-square w-full">
        <Photo url={url} name={name} />
      </div>
      <div className="px-1 pb-1 group-data-[compact=true]:px-0.5 group-data-[compact=true]:pb-0">
        <p className="truncate font-semibold group-data-[compact=true]:text-xs">{name}</p>
        <p className="text-xs text-zinc-500 group-data-[compact=true]:hidden">
          {sub ? `${sub} · ` : ""}
          {stats.units} un. · {stats.sold} vend.
        </p>
        <p className={`text-sm font-semibold tabular-nums group-data-[compact=true]:text-[11px] ${stats.profit >= 0 ? "text-emerald-700 dark:text-emerald-400" : "text-rose-600"}`}>
          {stats.sold ? money(stats.profit) : <span className="font-normal text-zinc-400">sem vendas</span>}
        </p>
      </div>
    </Link>
  );
}

export function StatsTiles({ stats }: { stats: Stats }) {
  const tiles = [
    { label: "Unidades", value: `${stats.units}`, sub: `${stats.inStock} em stock · ${stats.sold} vendidas` },
    { label: "Lucro total", value: money(stats.profit), tone: stats.profit },
    { label: "Compra média", value: stats.avgBuy === null ? "—" : money(stats.avgBuy) },
    { label: "Venda média", value: stats.avgSell === null ? "—" : money(stats.avgSell), sub: stats.margin === null ? undefined : `margem ${stats.margin.toFixed(0)}%` },
  ];
  return (
    <div className="grid grid-cols-2 gap-2">
      {tiles.map((t) => (
        <div key={t.label} className="card p-3">
          <p className="text-xs text-zinc-500">{t.label}</p>
          <p className={`mt-1 text-lg font-bold tabular-nums ${t.tone === undefined ? "" : t.tone >= 0 ? "text-emerald-700 dark:text-emerald-400" : "text-rose-600"}`}>{t.value}</p>
          {t.sub && <p className="text-xs text-zinc-500">{t.sub}</p>}
        </div>
      ))}
    </div>
  );
}
