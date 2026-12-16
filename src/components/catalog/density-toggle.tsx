"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";

export function DensityToggle({ compact }: { compact: boolean }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const set = (c: boolean) => {
    document.cookie = `catalogo_vista=${c ? "compacta" : "normal"}; path=/; max-age=31536000; samesite=lax`;
    start(() => router.refresh());
  };
  const btn = (on: boolean) =>
    `flex h-8 w-9 items-center justify-center rounded-md ${on ? "bg-card shadow-sm" : "text-zinc-500"}`;
  return (
    <div className={`inline-flex gap-0.5 rounded-lg bg-black/5 p-0.5 dark:bg-white/10 ${pending ? "opacity-60" : ""}`} role="group" aria-label="Tamanho">
      <button type="button" aria-label="Vista normal" aria-pressed={!compact} className={btn(!compact)} onClick={() => set(false)}>
        <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor" aria-hidden>
          <rect x="3" y="3" width="8" height="8" rx="1.5" /><rect x="13" y="3" width="8" height="8" rx="1.5" />
          <rect x="3" y="13" width="8" height="8" rx="1.5" /><rect x="13" y="13" width="8" height="8" rx="1.5" />
        </svg>
      </button>
      <button type="button" aria-label="Vista compacta" aria-pressed={compact} className={btn(compact)} onClick={() => set(true)}>
        <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor" aria-hidden>
          {[3, 10, 17].flatMap((y) => [3, 10, 17].map((x) => <rect key={`${x}-${y}`} x={x} y={y} width="4.5" height="4.5" rx="1" />))}
        </svg>
      </button>
    </div>
  );
}
