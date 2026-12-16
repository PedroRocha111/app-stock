"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import type { Category, Platform } from "@/lib/types";

type Props = {
  status: string;
  category: string;
  platform: string;
  q: string;
  categories: Category[];
  platforms: Platform[];
};

const TABS = [
  { value: "em_stock", label: "Em stock" },
  { value: "vendido", label: "Vendidos" },
  { value: "todos", label: "Todos" },
];

export function Filters({ status, category, platform, q, categories, platforms }: Props) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [text, setText] = useState(q);

  function href(next: Partial<Record<"status" | "cat" | "plat" | "q", string>>) {
    const params = new URLSearchParams();
    const merged = { status, cat: category, plat: platform, q: text, ...next };
    if (merged.status && merged.status !== "em_stock") params.set("status", merged.status);
    if (merged.cat) params.set("cat", merged.cat);
    if (merged.plat) params.set("plat", merged.plat);
    if (merged.q) params.set("q", merged.q);
    const s = params.toString();
    return s ? `/?${s}` : "/";
  }

  function go(next: Parameters<typeof href>[0]) {
    startTransition(() => router.replace(href(next), { scroll: false }));
  }

  // Pesquisa com pequeno atraso enquanto escreves.
  useEffect(() => {
    if (text === q) return;
    const t = setTimeout(() => go({ q: text }), 350);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text]);

  return (
    <div className={`space-y-3 transition-opacity ${pending ? "opacity-60" : ""}`}>
      <div className="grid grid-cols-3 gap-1 rounded-xl bg-zinc-200/70 p-1 dark:bg-zinc-800">
        {TABS.map((t) => (
          <Link
            key={t.value}
            href={href({ status: t.value })}
            replace
            scroll={false}
            className={`rounded-lg py-2 text-center text-sm font-medium ${
              status === t.value ? "bg-card shadow-sm" : "text-zinc-600 dark:text-zinc-400"
            }`}
          >
            {t.label}
          </Link>
        ))}
      </div>
      <input
        type="search"
        placeholder="Pesquisar (ex: casaco, Dickies, azul…)"
        value={text}
        onChange={(e) => setText(e.target.value)}
        className="input"
      />
      <div className="grid grid-cols-2 gap-2">
        <select value={category} onChange={(e) => go({ cat: e.target.value })} className="input" aria-label="Categoria">
          <option value="">Todas as categorias</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
        <select value={platform} onChange={(e) => go({ plat: e.target.value })} className="input" aria-label="Plataforma">
          <option value="">Todas as plataformas</option>
          {platforms.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}
