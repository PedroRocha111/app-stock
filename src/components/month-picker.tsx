"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useTransition } from "react";

export function MonthPicker({
  value,
  options,
}: {
  value: string;
  options: { value: string; label: string }[];
}) {
  const router = useRouter();
  const pathname = usePathname();
  const sp = useSearchParams();
  const [pending, start] = useTransition();
  return (
    <label
      className={`relative inline-flex shrink-0 items-center ${pending ? "opacity-60" : ""}`}
    >
      <span className="sr-only">Mês</span>
      <select
        value={value}
        onChange={(e) => {
          const p = new URLSearchParams(sp.toString());
          p.set("mes", e.target.value);
          start(() =>
            router.replace(`${pathname}?${p.toString()}`, { scroll: false }),
          );
        }}
        className="h-10 appearance-none rounded-full bg-card py-0 pr-9 pl-4 text-sm leading-10 font-medium ring-1 ring-black/10 dark:ring-white/15"
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
      <svg
        viewBox="0 0 24 24"
        className="pointer-events-none absolute right-3 h-4 w-4 text-zinc-500"
        fill="none"
        stroke="currentColor"
        strokeWidth={2}
        strokeLinecap="round"
        aria-hidden
      >
        <path d="M6 9l6 6 6-6" />
      </svg>
    </label>
  );
}
