"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useTransition } from "react";

export function MonthPicker({ value, options }: { value: string; options: { value: string; label: string }[] }) {
  const router = useRouter();
  const pathname = usePathname();
  const sp = useSearchParams();
  const [pending, start] = useTransition();
  return (
    <select
      value={value}
      aria-label="Mês"
      onChange={(e) => {
        const p = new URLSearchParams(sp.toString());
        p.set("mes", e.target.value);
        start(() => router.replace(`${pathname}?${p.toString()}`, { scroll: false }));
      }}
      className={`rounded-full bg-card px-3 py-1.5 text-sm font-medium ring-1 ring-black/10 dark:ring-white/15 ${pending ? "opacity-60" : ""}`}
    >
      {options.map((o) => (
        <option key={o.value} value={o.value}>
          {o.label}
        </option>
      ))}
    </select>
  );
}
