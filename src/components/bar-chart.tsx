"use client";

import { useState } from "react";
import { money } from "@/lib/format";

export type Bar = { key: string; label: string; value: number; detail?: string; href?: string };

/**
 * Gráfico de barras simples (uma série), com barras abaixo de zero para prejuízo,
 * tooltip ao passar/tocar e navegação opcional ao clicar.
 */
export function BarChart({
  bars,
  height = 180,
  onSelect,
  selectedKey,
  labelEvery = 1,
  ariaLabel,
  tone = "profit",
}: {
  bars: Bar[];
  height?: number;
  onSelect?: (key: string) => void;
  selectedKey?: string;
  labelEvery?: number;
  ariaLabel: string;
  /** profit: verde/vermelho conforme o sinal; spend: uma só cor para gastos. */
  tone?: "profit" | "spend";
}) {
  const [hover, setHover] = useState<number | null>(null);
  const W = 100 * bars.length;
  const padTop = 12;
  const padBottom = 22;
  const plotH = height - padTop - padBottom;
  const max = Math.max(0, ...bars.map((b) => b.value));
  const min = Math.min(0, ...bars.map((b) => b.value));
  const span = max - min || 1;
  const y = (v: number) => padTop + ((max - v) / span) * plotH;
  const zero = y(0);
  const barW = 100 * 0.62;
  const active = hover ?? null;

  return (
    <div className="relative">
      <svg
        viewBox={`0 0 ${W} ${height}`}
        preserveAspectRatio="none"
        className="block h-[180px] w-full touch-manipulation"
        role="img"
        aria-label={ariaLabel}
        onMouseLeave={() => setHover(null)}
      >
        <line x1={0} x2={W} y1={zero} y2={zero} className="stroke-zinc-300 dark:stroke-zinc-600" strokeWidth={1} vectorEffect="non-scaling-stroke" />
        {bars.map((b, i) => {
          const x = i * 100 + (100 - barW) / 2;
          const top = Math.min(y(b.value), zero);
          const h = Math.max(Math.abs(y(b.value) - zero), b.value === 0 ? 0 : 1.5);
          const neg = b.value < 0;
          const dim = (active !== null && active !== i) || (selectedKey && selectedKey !== b.key && active === null);
          return (
            <g key={b.key}>
              <rect
                x={x}
                y={top}
                width={barW}
                height={h}
                rx={4}
                className={`${tone === "spend" ? "fill-amber-500" : neg ? "fill-rose-500" : "fill-emerald-600"} transition-opacity`}
                opacity={dim ? 0.35 : 1}
              />
              {/* Área de toque maior que a barra */}
              <rect
                x={i * 100}
                y={0}
                width={100}
                height={height}
                fill="transparent"
                className={onSelect ? "cursor-pointer" : ""}
                onMouseEnter={() => setHover(i)}
                onTouchStart={() => setHover(i)}
                onClick={() => onSelect?.(b.key)}
              >
                <title>{`${b.detail ?? b.label}: ${money(b.value)}`}</title>
              </rect>
            </g>
          );
        })}
      </svg>
      <div className="pointer-events-none mt-1 flex text-[10px] text-zinc-500">
        {bars.map((b, i) => (
          <span key={b.key} className="flex-1 text-center">
            {i % labelEvery === 0 ? b.label : ""}
          </span>
        ))}
      </div>
      {active !== null && (
        <div
          className="pointer-events-none absolute -top-2 z-10 -translate-x-1/2 -translate-y-full rounded-lg bg-zinc-900 px-2.5 py-1.5 text-xs whitespace-nowrap text-white shadow-lg dark:bg-zinc-100 dark:text-zinc-900"
          style={{ left: `${Math.min(80, Math.max(20, ((active + 0.5) / bars.length) * 100))}%` }}
        >
          <span className="opacity-70">{bars[active].detail ?? bars[active].label}</span>{" "}
          <span className="font-semibold">{money(bars[active].value)}</span>
        </div>
      )}
    </div>
  );
}
