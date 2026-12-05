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
      aria-current={active ? "page" : undefined}
      className={`relative flex flex-1 flex-col items-center gap-0.5 py-1.5 text-[10px] transition-colors ${active ? "font-semibold text-ink" : "text-zinc-500"}`}
    >
      <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth={active ? 2.4 : 1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        {ICONS[icon]}
      </svg>
      {label}
      <span className={`absolute -bottom-0.5 h-1 w-1 rounded-full bg-ink transition-opacity ${active ? "opacity-100" : "opacity-0"}`} aria-hidden />
    </Link>
  );
}

export function NavLinks() {
  const pathname = usePathname();
  const sold = useSearchParams().get("status") === "vendido";
  const isStock = (pathname === "/" && !sold) || (pathname.startsWith("/items/") && pathname !== "/items/new");

  return (
    <nav
      className="pointer-events-none fixed inset-x-0 bottom-0 z-20 px-4 pb-[max(env(safe-area-inset-bottom),0.75rem)]"
      aria-label="Navegação principal"
    >
      <div className="pointer-events-auto mx-auto flex max-w-md items-center rounded-full bg-card/80 px-2 py-1.5 shadow-[0_8px_30px_rgb(0,0,0,0.12)] ring-1 ring-black/5 backdrop-blur-xl backdrop-saturate-150 dark:shadow-[0_8px_30px_rgb(0,0,0,0.5)] dark:ring-white/10">
        <Tab href="/" icon="stock" label="Stock" active={isStock} />
        <Tab href="/?status=vendido" icon="vendas" label="Vendas" active={pathname === "/" && sold} />
        <div className="flex flex-1 justify-center">
          <Link
            href="/items/new"
            className={`flex h-12 w-12 items-center justify-center rounded-full bg-ink text-paper shadow-md transition-transform active:scale-95 ${
              pathname === "/items/new" ? "ring-2 ring-ink ring-offset-2 ring-offset-card" : ""
            }`}
            aria-label="Adicionar ao stock"
          >
            <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth={2.4} strokeLinecap="round" aria-hidden>
              <path d="M12 5v14M5 12h14" />
            </svg>
          </Link>
        </div>
        <Tab href="/financas" icon="financas" label="Finanças" active={pathname.startsWith("/financas")} />
        <Tab href="/catalogo" icon="catalogo" label="Catálogo" active={pathname.startsWith("/catalogo")} />
      </div>
    </nav>
  );
}
