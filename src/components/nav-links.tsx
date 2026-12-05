"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";

function Tab({ href, icon, label, active }: { href: string; icon: string; label: string; active: boolean }) {
  return (
    <Link
      href={href}
      className={`flex flex-1 flex-col items-center py-1 text-[11px] ${active ? "font-semibold text-emerald-600" : "text-zinc-500"}`}
    >
      <span className="text-xl" aria-hidden>
        {icon}
      </span>
      {label}
    </Link>
  );
}

export function NavLinks() {
  const pathname = usePathname();
  const sold = useSearchParams().get("status") === "vendido";
  const isStock = (pathname === "/" && !sold) || (pathname.startsWith("/items/") && pathname !== "/items/new");

  return (
    <nav className="fixed inset-x-0 bottom-0 z-20 border-t border-black/5 bg-card/95 pb-[env(safe-area-inset-bottom)] backdrop-blur dark:border-white/10">
      <div className="mx-auto flex max-w-2xl items-center px-2 py-2">
        <Tab href="/" icon="📦" label="Stock" active={isStock} />
        <Tab href="/?status=vendido" icon="💶" label="Vendas" active={pathname === "/" && sold} />
        <div className="flex flex-1 justify-center">
          <Link
            href="/items/new"
            className="-mt-8 flex h-16 w-16 items-center justify-center rounded-full bg-emerald-600 text-3xl text-white shadow-lg ring-4 ring-background"
            aria-label="Adicionar ao stock"
          >
            +
          </Link>
        </div>
        <Tab href="/financas" icon="📈" label="Finanças" active={pathname.startsWith("/financas")} />
        <Tab href="/catalogo" icon="🏷️" label="Catálogo" active={pathname.startsWith("/catalogo")} />
      </div>
    </nav>
  );
}
