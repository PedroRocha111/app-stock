"use client";

import { useActionState, useState } from "react";
import { deleteItems } from "@/app/actions";

/**
 * Lista de artigos com o botão "Escolher": marcas vários e apagas de uma vez.
 * Fora do modo de escolha, cada artigo abre normalmente.
 */
export function SelectableItems({ entries }: { entries: { id: string; node: React.ReactNode; group?: string }[] }) {
  const [selecting, setSelecting] = useState(false);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [confirming, setConfirming] = useState(false);
  const [state, action, pending] = useActionState(async (prev: Parameters<typeof deleteItems>[0], fd: FormData) => {
    const r = await deleteItems(prev, fd);
    if (r?.ok) {
      setSelected(new Set());
      setConfirming(false);
      setSelecting(false);
    }
    return r;
  }, undefined);
  const visible = new Set(entries.map((e) => e.id));
  const chosen = [...selected].filter((id) => visible.has(id));
  const toggle = (id: string) =>
    setSelected((s) => {
      const n = new Set(s);
      if (n.has(id)) n.delete(id);
      else n.add(id);
      return n;
    });

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-2 text-sm">
        <span className="text-zinc-500">
          {selecting ? `${chosen.length} escolhido${chosen.length === 1 ? "" : "s"}` : `${entries.length} artigo${entries.length === 1 ? "" : "s"}`}
        </span>
        <div className="flex gap-3">
          {selecting && (
            <button type="button" className="font-medium underline" onClick={() => setSelected(chosen.length === entries.length ? new Set() : new Set(entries.map((e) => e.id)))}>
              {chosen.length === entries.length ? "Nenhum" : "Todos"}
            </button>
          )}
          <button
            type="button"
            className="font-semibold underline"
            onClick={() => {
              setSelecting((v) => !v);
              setSelected(new Set());
              setConfirming(false);
            }}
          >
            {selecting ? "Cancelar" : "Escolher para apagar"}
          </button>
        </div>
      </div>
      {state?.ok && <p className="alert-ok">{state.ok}</p>}

      <ul className={`space-y-2 ${selecting && chosen.length ? "pb-36" : ""}`}>
        {entries.map((e, idx) => {
          const on = selected.has(e.id);
          const header = e.group && e.group !== entries[idx - 1]?.group;
          return (
            <li key={e.id} className="relative">
              {header && <h2 className="px-1 pt-2 pb-1 text-xs font-semibold text-zinc-500">{e.group}</h2>}
              <div className="relative">
              {e.node}
              {selecting && (
                <button
                  type="button"
                  onClick={() => toggle(e.id)}
                  aria-pressed={on}
                  aria-label={on ? "Tirar da escolha" : "Escolher"}
                  className={`absolute inset-0 rounded-lg ${on ? "bg-rose-500/15 ring-2 ring-rose-600" : "bg-transparent"}`}
                >
                  <span className={`absolute -top-2 -right-2 flex h-7 w-7 items-center justify-center rounded-full border-2 shadow ${on ? "border-rose-600 bg-rose-600 text-white" : "border-zinc-400 bg-card"}`}>
                    {on && (
                      <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                        <path d="M5 12l5 5 9-10" />
                      </svg>
                    )}
                  </span>
                </button>
              )}
              </div>
            </li>
          );
        })}
      </ul>

      {selecting && chosen.length > 0 && (
        <div className="fixed inset-x-0 bottom-24 z-30 px-4">
          <form action={action} className="mx-auto max-w-md space-y-3 rounded-2xl bg-card p-3 shadow-2xl ring-1 ring-black/10 dark:ring-white/15">
            {chosen.map((id) => (
              <input key={id} type="hidden" name="ids" value={id} />
            ))}
            {confirming && (
              <p className="text-sm">
                Apagar <strong>{chosen.length === 1 ? "este artigo" : `${chosen.length} artigos`}</strong>, com as vendas e fotos? Não dá para desfazer.
              </p>
            )}
            {state?.error && <p className="alert-error">{state.error}</p>}
            {confirming ? (
              <div className="flex gap-2">
                <button className="btn-danger flex-1" disabled={pending}>
                  {pending ? "A apagar…" : "Sim, apagar"}
                </button>
                <button type="button" className="btn-secondary" onClick={() => setConfirming(false)}>
                  Não
                </button>
              </div>
            ) : (
              <button type="button" className="btn-danger w-full" onClick={() => setConfirming(true)}>
                Apagar {chosen.length === 1 ? "1 artigo" : `${chosen.length} artigos`}
              </button>
            )}
          </form>
        </div>
      )}
    </div>
  );
}
