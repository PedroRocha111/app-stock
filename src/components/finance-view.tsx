"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { BarChart, type Bar } from "@/components/bar-chart";
import type { Category, Platform } from "@/lib/types";

type Params = { ano: string; mes: string; cat: string; plat: string };

function useNav(current: Params) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const go = (next: Partial<Params>) => {
    const p = { ...current, ...next };
    const qs = new URLSearchParams();
    for (const [k, v] of Object.entries(p)) if (v) qs.set(k, v);
    start(() => router.replace(`/financas?${qs.toString()}`, { scroll: false }));
  };
  return { go, pending };
}

export function FinanceFilters({
  params,
  years,
  categories,
  platforms,
}: {
  params: Params;
  years: string[];
  categories: Category[];
  platforms: Platform[];
}) {
  const { go, pending } = useNav(params);
  return (
    <div className={`grid grid-cols-3 gap-2 transition-opacity ${pending ? "opacity-60" : ""}`}>
      <select value={params.ano} onChange={(e) => go({ ano: e.target.value, mes: "" })} className="input" aria-label="Ano">
        {years.map((y) => (
          <option key={y} value={y}>
            {y}
          </option>
        ))}
      </select>
      <select value={params.cat} onChange={(e) => go({ cat: e.target.value })} className="input" aria-label="Categoria">
        <option value="">Categorias</option>
        {categories.map((c) => (
          <option key={c.id} value={c.id}>
            {c.name}
          </option>
        ))}
      </select>
      <select value={params.plat} onChange={(e) => go({ plat: e.target.value })} className="input" aria-label="Plataforma">
        <option value="">Plataformas</option>
        {platforms.map((p) => (
          <option key={p.id} value={p.id}>
            {p.name}
          </option>
        ))}
      </select>
    </div>
  );
}

export function MonthlyChart({ params, bars }: { params: Params; bars: Bar[] }) {
  const { go } = useNav(params);
  return (
    <BarChart
      bars={bars}
      ariaLabel={`Lucro líquido por mês em ${params.ano}`}
      selectedKey={params.mes || undefined}
      onSelect={(key) => go({ mes: key === params.mes ? "" : key })}
    />
  );
}

export function DailyChart({ bars, label }: { bars: Bar[]; label: string }) {
  return <BarChart bars={bars} ariaLabel={label} labelEvery={5} />;
}

export function ClearMonth({ params }: { params: Params }) {
  const { go } = useNav(params);
  return (
    <button type="button" onClick={() => go({ mes: "" })} className="text-sm text-emerald-700 underline dark:text-emerald-400">
      Ver o ano todo
    </button>
  );
}
