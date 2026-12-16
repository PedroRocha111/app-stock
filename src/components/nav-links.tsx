"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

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

const MENU = [
  { href: "/items/new", label: "Adicionar artigo", sub: "Uma compra nova para o stock", icon: "M12 5v14M5 12h14", primary: true },
  { href: "/simulador", label: "Simular compra", sub: "Vale a pena comprar? Faz as contas antes", icon: "M5 3h14v18H5zM8 7h8M8 11h2M12 11h2M16 11h0M8 15h2M12 15h2M8 18h2M12 18h2" },
  { href: "/exportar", label: "Exportar para Excel", sub: "Descarrega todos os artigos", icon: "M12 4v11m0 0l-4-4m4 4l4-4M5 19h14", download: true },
];

export function NavLinks() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const isStock = pathname === "/" || (pathname.startsWith("/items/") && pathname !== "/items/new");

  // Fecha o menu ao mudar de página ou com a tecla Esc.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <>
      {open && (
        <div className="fixed inset-0 z-30 flex items-end bg-black/40 backdrop-blur-[2px]" onClick={() => setOpen(false)}>
          <div
            role="dialog"
            aria-label="O que queres fazer?"
            className="mx-auto mb-[max(env(safe-area-inset-bottom),0.75rem)] w-full max-w-md space-y-1 rounded-3xl bg-card p-2 px-4 pt-4 pb-24 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {MENU.map((m) => {
              const inner = (
                <>
                  <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full ${m.primary ? "bg-ink text-paper" : "bg-zinc-100 dark:bg-zinc-800"}`}>
                    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                      <path d={m.icon} />
                    </svg>
                  </span>
                  <span className="min-w-0">
                    <span className="block font-semibold">{m.label}</span>
                    <span className="block text-xs text-zinc-500">{m.sub}</span>
                  </span>
                </>
              );
              const cls = "flex items-center gap-3 rounded-2xl p-2 hover:bg-black/5 dark:hover:bg-white/10";
              return m.download ? (
                <a key={m.href} href={m.href} download className={cls} onClick={() => setOpen(false)}>{inner}</a>
              ) : (
                <Link key={m.href} href={m.href} className={cls} onClick={() => setOpen(false)}>{inner}</Link>
              );
            })}
          </div>
        </div>
      )}
      <nav
        className="pointer-events-none fixed inset-x-0 bottom-0 z-40 px-4 pb-[max(env(safe-area-inset-bottom),0.75rem)]"
        aria-label="Navegação principal"
      >
        <div className="pointer-events-auto mx-auto flex max-w-md items-center rounded-full bg-card/80 px-2 py-1.5 shadow-[0_8px_30px_rgb(0,0,0,0.12)] ring-1 ring-black/5 backdrop-blur-xl backdrop-saturate-150 dark:shadow-[0_8px_30px_rgb(0,0,0,0.5)] dark:ring-white/10">
          <Tab href="/" icon="stock" label="Stock" active={isStock && !open} />
          <Tab href="/vendas" icon="vendas" label="Vendas" active={pathname.startsWith("/vendas") && !open} />
          <div className="flex flex-1 justify-center">
            <button
              type="button"
              onClick={() => setOpen((v) => !v)}
              aria-expanded={open}
              className={`flex h-12 w-12 items-center justify-center rounded-full bg-ink text-paper shadow-md transition-transform active:scale-95 ${
                pathname === "/items/new" || pathname === "/simulador" ? "ring-2 ring-ink ring-offset-2 ring-offset-card" : ""
              }`}
              aria-label={open ? "Fechar menu" : "Adicionar ou outras ações"}
            >
              <svg viewBox="0 0 24 24" className={`h-6 w-6 transition-transform ${open ? "rotate-45" : ""}`} fill="none" stroke="currentColor" strokeWidth={2.4} strokeLinecap="round" aria-hidden>
                <path d="M12 5v14M5 12h14" />
              </svg>
            </button>
          </div>
          <Tab href="/financas" icon="financas" label="Finanças" active={pathname.startsWith("/financas") && !open} />
          <Tab href="/catalogo" icon="catalogo" label="Catálogo" active={pathname.startsWith("/catalogo") && !open} />
        </div>
      </nav>
    </>
  );
}
