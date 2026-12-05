"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";

export function NavLinks() {
  const pathname = usePathname();
  const sold = useSearchParams().get("status") === "vendido";
  const isSales = pathname === "/" && sold;
  const isStock = (pathname === "/" && !sold) || (pathname.startsWith("/items/") && pathname !== "/items/new");

  return (
    <nav className="fixed inset-x-0 bottom-0 z-20 border-t border-black/5 bg-card/95 pb-[env(safe-area-inset-bottom)] backdrop-blur dark:border-white/10">
      <div className="mx-auto flex max-w-2xl items-center justify-around px-4 py-2">
        <Link href="/" className={`flex flex-col items-center px-4 py-1 text-xs ${isStock ? "text-emerald-600 font-semibold" : "text-zinc-500"}`}>
          <span className="text-xl" aria-hidden>📦</span>
          Stock
        </Link>
        <Link
          href="/?status=vendido"
          className={`flex flex-col items-center px-4 py-1 text-xs ${isSales ? "text-emerald-600 font-semibold" : "text-zinc-500"}`}
        >
          <span className="text-xl" aria-hidden>💶</span>
          Vendas
        </Link>
        <Link
          href="/items/new"
          className="-mt-8 flex h-16 w-16 items-center justify-center rounded-full bg-emerald-600 text-3xl text-white shadow-lg ring-4 ring-background"
          aria-label="Adicionar ao stock"
        >
          +
        </Link>
        <Link
          href="/financas"
          className={`flex flex-col items-center px-4 py-1 text-xs ${pathname.startsWith("/financas") ? "text-emerald-600 font-semibold" : "text-zinc-500"}`}
        >
          <span className="text-xl" aria-hidden>📈</span>
          Finanças
        </Link>

      </div>
    </nav>
  );
}
