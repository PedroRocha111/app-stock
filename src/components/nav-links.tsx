"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";

const ICONS: Record<string, React.ReactNode> = {
  stock: <path d="M3 7l9-4 9 4v10l-9 4-9-4V7zm0 0l9 4 9-4M12 11v10" />,
  vendas: <path d="M17 6.5A6.5 6.5 0 1 0 17 17.5M4 10h9M4 14h9" />,
  financas: <path d="M4 20V4M4 20h16M8 16v-4M12 16V8M16 16v-6M20 16V6" />,
  catalogo: <path d="M3 12V4h8l10 10-8 8L3 12zM7.5 7.5h.01" />,
};

function Tab({ href, icon, label, active }: { href: string; icon: string; label: string; active: boolean }) {
  return (
    <Link
      href={href}
      className={`flex flex-1 flex-col items-center py-1 text-[11px] ${active ? "font-semibold text-ink" : "text-zinc-500"}`}
    >
      <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth={active ? 2.4 : 1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        {ICONS[icon]}
      </svg>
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
        <Tab href="/" icon="stock" label="Stock" active={isStock} />
        <Tab href="/?status=vendido" icon="vendas" label="Vendas" active={pathname === "/" && sold} />
        <div className="flex flex-1 justify-center">
          <Link
            href="/items/new"
            className="-mt-8 flex h-16 w-16 items-center justify-center rounded-full bg-ink text-3xl text-paper shadow-lg ring-4 ring-background"
            aria-label="Adicionar ao stock"
          >
            +
          </Link>
        </div>
        <Tab href="/financas" icon="financas" label="Finanças" active={pathname.startsWith("/financas")} />
        <Tab href="/catalogo" icon="catalogo" label="Catálogo" active={pathname.startsWith("/catalogo")} />
      </div>
    </nav>
  );
}
