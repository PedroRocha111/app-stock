"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState, useTransition } from "react";

/** Caixa de pesquisa (com pequeno atraso) e botões de filtro, guardados no endereço da página. */
export function ListControls({
  q,
  chips,
  chipParam,
  active,
  placeholder = "Pesquisar (ex: casaco, Dickies, azul…)",
}: {
  q: string;
  chips?: { value: string; label: string }[];
  chipParam?: string;
  active?: string;
  placeholder?: string;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const sp = useSearchParams();
  const [pending, start] = useTransition();
  const [text, setText] = useState(q);

  const href = (next: Record<string, string>) => {
    const p = new URLSearchParams(sp.toString());
    for (const [k, v] of Object.entries(next)) {
      if (v) p.set(k, v);
      else p.delete(k);
    }
    const s = p.toString();
    return s ? `${pathname}?${s}` : pathname;
  };

  useEffect(() => {
    if (text === q) return;
    const t = setTimeout(() => start(() => router.replace(href({ q: text.trim() }), { scroll: false })), 350);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text]);

  return (
    <div className={`space-y-3 transition-opacity ${pending ? "opacity-60" : ""}`}>
      <label className="relative block">
        <span className="sr-only">Pesquisar</span>
        <svg viewBox="0 0 24 24" className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-zinc-400" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" aria-hidden>
          <circle cx="11" cy="11" r="7" />
          <path d="M20 20l-3.5-3.5" />
        </svg>
        <input type="search" value={text} onChange={(e) => setText(e.target.value)} placeholder={placeholder} className="input pl-9" />
      </label>
      {chips && chipParam && (
        <div className="-mx-4 -my-1 flex gap-2 overflow-x-auto px-4 py-1.5 [scrollbar-width:none]">
          {chips.map((c) => {
            const on = (active ?? "") === c.value;
            return (
              <Link
                key={c.value}
                href={href({ [chipParam]: c.value })}
                replace
                scroll={false}
                className={`shrink-0 rounded-full px-3.5 py-1.5 text-sm font-medium whitespace-nowrap ${
                  on ? "bg-ink text-paper" : "bg-card ring-1 ring-black/10 dark:ring-white/15"
                }`}
              >
                {c.label}
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
