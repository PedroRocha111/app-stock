"use client";

import { useActionState, useState } from "react";
import { saveGoal } from "@/app/(app)/vendas/actions";
import { money } from "@/lib/format";

function Bar({ label, value, goal, format }: { label: string; value: number; goal: number; format: (n: number) => string }) {
  const pct = goal > 0 ? Math.max(0, Math.min(100, (value / goal) * 100)) : 0;
  const done = value >= goal;
  return (
    <div>
      <div className="flex items-baseline justify-between gap-2 text-sm">
        <span className="text-zinc-500">{label}</span>
        <span className="tabular-nums">
          <strong>{format(value)}</strong> <span className="text-zinc-500">de {format(goal)}</span>
        </span>
      </div>
      <div
        className="mt-1.5 h-2.5 overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-800"
        role="progressbar"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(pct)}
      >
        <div className={`h-full rounded-full ${done ? "bg-emerald-600" : "bg-ink"}`} style={{ width: `${pct}%` }} />
      </div>
      <p className="mt-1 text-xs text-zinc-500">
        {done ? "Meta cumprida!" : `${Math.round(pct)}% · faltam ${format(goal - value)}`}
      </p>
    </div>
  );
}

/** Meta do mês: barras de progresso de lucro e de vendas, com um formulário para a mudar. */
export function GoalCard({
  title,
  profit,
  sales,
  goalProfit,
  goalSales,
  editable = true,
}: {
  title: string;
  profit: number;
  sales: number;
  goalProfit: number | null;
  goalSales: number | null;
  editable?: boolean;
}) {
  const [editing, setEditing] = useState(false);
  const [state, action, pending] = useActionState(async (prev: Parameters<typeof saveGoal>[0], fd: FormData) => {
    const r = await saveGoal(prev, fd);
    if (r?.ok) setEditing(false);
    return r;
  }, undefined);
  const hasGoal = goalProfit !== null || goalSales !== null;
  if (!hasGoal && !editable) return null;

  return (
    <section className="card space-y-3">
      <div className="flex items-center justify-between gap-2">
        <h2 className="font-semibold">{title}</h2>
        {editable && (
          <button type="button" className="text-sm font-medium underline" onClick={() => setEditing((v) => !v)}>
            {editing ? "Cancelar" : hasGoal ? "Mudar meta" : "Definir meta"}
          </button>
        )}
      </div>

      {editing ? (
        <form action={action} className="space-y-3">
          <div className="grid grid-cols-2 gap-2">
            <label className="field">
              <span>Lucro (€)</span>
              <input name="goal_profit" inputMode="decimal" defaultValue={goalProfit ?? ""} placeholder="ex: 300" className="input" />
            </label>
            <label className="field">
              <span>N.º de vendas</span>
              <input name="goal_sales" inputMode="numeric" defaultValue={goalSales ?? ""} placeholder="ex: 20" className="input" />
            </label>
          </div>
          <p className="text-xs text-zinc-500">Podes preencher só uma. Deixa vazio para não teres meta.</p>
          {state?.error && <p className="alert-error">{state.error}</p>}
          <button className="btn-primary w-full" disabled={pending}>
            {pending ? "A guardar…" : "Guardar meta"}
          </button>
        </form>
      ) : hasGoal ? (
        <div className="space-y-3">
          {goalProfit !== null && <Bar label="Lucro" value={profit} goal={goalProfit} format={(n) => money(n)} />}
          {goalSales !== null && <Bar label="Vendas" value={sales} goal={goalSales} format={(n) => String(Math.max(0, Math.round(n)))} />}
        </div>
      ) : (
        <p className="text-sm text-zinc-500">Define quanto queres lucrar ou quantas vendas queres fazer por mês, e acompanha aqui.</p>
      )}
      {state?.ok && !editing && <p className="alert-ok">{state.ok}</p>}
    </section>
  );
}
