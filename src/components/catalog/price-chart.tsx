"use client";

import { useState } from "react";
import { money } from "@/lib/format";

type Point = { month: string; buy: number | null; sell: number | null; nBuy: number; nSell: number };

const MONTHS = ["Jan", "Fev", "Mar", "Abr", "Mai", "Jun", "Jul", "Ago", "Set", "Out", "Nov", "Dez"];
const BUY = "#8a8a8a"; // cinzento tracejado: compra
const SELL = "currentColor"; // preto (ou branco no modo escuro): venda
const label = (m: string) => `${MONTHS[Number(m.slice(5, 7)) - 1]} ${m.slice(2, 4)}`;

/** Preço médio de compra vs. venda por mês (um só eixo, em euros). */
export function PriceChart({ points }: { points: Point[] }) {
  const [hover, setHover] = useState<number | null>(null);
  if (points.length === 0) return <p className="text-sm text-zinc-500">Ainda sem dados para o gráfico.</p>;

  const W = 320, H = 150, L = 36, R = 8, T = 8, B = 20;
  const values = points.flatMap((p) => [p.buy, p.sell]).filter((v): v is number => v !== null);
  const max = Math.max(...values, 1) * 1.1;
  const step = points.length > 1 ? (W - L - R) / (points.length - 1) : 0;
  const x = (i: number) => (points.length > 1 ? L + i * step : (L + W - R) / 2);
  const y = (v: number) => T + (1 - v / max) * (H - T - B);
  const ticks = [0, max / 2, max].map((v) => Math.round(v));

  const path = (key: "buy" | "sell") => {
    let d = "";
    let pen = false;
    points.forEach((p, i) => {
      const v = p[key];
      if (v === null) return; // salta meses sem dados, mas liga os pontos existentes
      d += `${pen ? "L" : "M"}${x(i).toFixed(1)},${y(v).toFixed(1)} `;
      pen = true;
    });
    return d;
  };
  const every = Math.ceil(points.length / 6);
  const h = hover !== null ? points[hover] : null;

  return (
    <div className="text-ink">
      <div className="mb-2 flex gap-4 text-xs text-zinc-600 dark:text-zinc-400">
        <span className="flex items-center gap-1.5">
          <svg width="18" height="6" aria-hidden><line x1="0" y1="3" x2="18" y2="3" stroke={BUY} strokeWidth="2" strokeDasharray="4 3" /></svg>
          Compra média
        </span>
        <span className="flex items-center gap-1.5">
          <svg width="18" height="6" aria-hidden><line x1="0" y1="3" x2="18" y2="3" stroke={SELL} strokeWidth="2" /></svg>
          Venda média
        </span>
      </div>
      <div className="relative">
        <svg viewBox={`0 0 ${W} ${H}`} className="block w-full" role="img" aria-label="Preço médio de compra e de venda por mês" onMouseLeave={() => setHover(null)}>
          {ticks.map((t) => (
            <g key={t}>
              <line x1={L} x2={W - R} y1={y(t)} y2={y(t)} className="stroke-zinc-200 dark:stroke-zinc-700" strokeWidth={0.5} />
              <text x={L - 4} y={y(t) + 3} textAnchor="end" className="fill-zinc-500 text-[8px]">{t}€</text>
            </g>
          ))}
          {points.map((p, i) =>
            i % every === 0 ? (
              <text key={p.month} x={x(i)} y={H - 6} textAnchor="middle" className="fill-zinc-500 text-[8px]">{label(p.month)}</text>
            ) : null,
          )}
          {hover !== null && <line x1={x(hover)} x2={x(hover)} y1={T} y2={H - B} className="stroke-zinc-400" strokeWidth={0.5} />}
          <path d={path("buy")} fill="none" stroke={BUY} strokeWidth={2} strokeDasharray="5 3" strokeLinejoin="round" />
          <path d={path("sell")} fill="none" stroke={SELL} strokeWidth={2} strokeLinejoin="round" />
          {points.map((p, i) => (
            <g key={p.month}>
              {p.buy !== null && <circle cx={x(i)} cy={y(p.buy)} r={hover === i ? 4 : 2.5} fill={BUY} className="stroke-card" strokeWidth={1.5} />}
              {p.sell !== null && <circle cx={x(i)} cy={y(p.sell)} r={hover === i ? 4 : 2.5} fill={SELL} className="stroke-card" strokeWidth={1.5} />}
              <rect
                x={x(i) - Math.max(step, 20) / 2}
                y={0}
                width={Math.max(step, 20)}
                height={H}
                fill="transparent"
                onMouseEnter={() => setHover(i)}
                onTouchStart={() => setHover(i)}
              />
            </g>
          ))}
        </svg>
        {h && (
          <div
            className="pointer-events-none absolute top-0 z-10 -translate-x-1/2 -translate-y-full rounded-lg bg-zinc-900 px-2.5 py-1.5 text-xs whitespace-nowrap text-white shadow-lg dark:bg-zinc-100 dark:text-zinc-900"
            style={{ left: `${Math.min(80, Math.max(20, (x(hover!) / W) * 100))}%` }}
          >
            <div className="opacity-70">{label(h.month)}</div>
            <div>Compra: <b>{h.buy === null ? "—" : money(h.buy)}</b> <span className="opacity-70">({h.nBuy})</span></div>
            <div>Venda: <b>{h.sell === null ? "—" : money(h.sell)}</b> <span className="opacity-70">({h.nSell})</span></div>
          </div>
        )}
      </div>
    </div>
  );
}
