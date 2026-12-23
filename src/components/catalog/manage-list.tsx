"use client";

import Link from "next/link";
import { useActionState, useMemo, useState } from "react";
import { cleanupCatalog, deleteEntities } from "@/app/(app)/catalogo/actions";
import type { Level } from "@/lib/catalog";

type Row = { id: string; name: string; sub: string; items: number; href: string };

const NOUN: Record<Level, [string, string]> = {
  marca: ["marca", "marcas"],
  modelo: ["modelo", "modelos"],
  variante: ["variante", "variantes"],
};
const norm = (t: string) => t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

/** Lista da página "Gerir": escolher vários e apagar de uma vez. */
export function ManageList({ level, rows, orphans }: { level: Level; rows: Row[]; orphans: number }) {
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [filter, setFilter] = useState("");
  const [confirming, setConfirming] = useState(false);
  const [withItems, setWithItems] = useState(false);
  // Depois de apagar, limpa a seleção.
  const [state, action, pending] = useActionState(async (prev: Parameters<typeof deleteEntities>[0], fd: FormData) => {
    const r = await deleteEntities(prev, fd);
    if (r?.ok) {
      setSelected(new Set());
      setConfirming(false);
      setWithItems(false);
    }
    return r;
  }, undefined);
  const [cleanState, cleanAction, cleaning] = useActionState(cleanupCatalog, undefined);


  const shown = useMemo(() => rows.filter((r) => !filter || norm(`${r.name} ${r.sub}`).includes(norm(filter))), [rows, filter]);
  const chosen = rows.filter((r) => selected.has(r.id));
  const itemsChosen = chosen.reduce((a, r) => a + r.items, 0);
  const needsItems = itemsChosen > 0 && level !== "variante";
  const [one, many] = NOUN[level];

  const toggle = (id: string) =>
    setSelected((s) => {
      const n = new Set(s);
      if (n.has(id)) n.delete(id);
      else n.add(id);
      return n;
    });
  const empties = shown.filter((r) => r.items === 0);

  return (
    <div className="space-y-3 pb-24">
      {orphans > 0 && (
        <form action={cleanAction} className="card flex items-center justify-between gap-3 bg-amber-50 dark:bg-amber-950/30">
          <p className="text-sm">
            Tens <strong>{orphans}</strong> {orphans === 1 ? "entrada" : "entradas"} sem nenhum artigo (marcas, modelos ou variantes).
          </p>
          <button className="btn-primary shrink-0 px-4 text-sm" disabled={cleaning}>
            {cleaning ? "A limpar…" : "Limpar"}
          </button>
        </form>
      )}
      {cleanState?.ok && <p className="alert-ok">{cleanState.ok}</p>}
      {state?.ok && <p className="alert-ok">{state.ok}</p>}

      <input type="search" value={filter} onChange={(e) => setFilter(e.target.value)} placeholder={`Procurar ${one}…`} className="input" />

      <div className="flex items-center justify-between text-sm">
        <span className="text-zinc-500">
          {shown.length} {shown.length === 1 ? one : many}
        </span>
        <div className="flex gap-3">
          {empties.length > 0 && (
            <button type="button" className="font-medium underline" onClick={() => setSelected(new Set(empties.map((r) => r.id)))}>
              Escolher os sem artigos
            </button>
          )}
          {selected.size > 0 && (
            <button type="button" className="font-medium underline" onClick={() => setSelected(new Set())}>
              Limpar escolha
            </button>
          )}
        </div>
      </div>

      <ul className="card divide-y divide-black/5 p-0 dark:divide-white/10">
        {shown.map((r) => {
          const on = selected.has(r.id);
          return (
            <li key={r.id} className={`flex items-center gap-3 px-3 ${on ? "bg-rose-50 dark:bg-rose-950/30" : ""}`}>
              <label className="flex min-w-0 flex-1 cursor-pointer items-center gap-3 py-3">
                <input type="checkbox" checked={on} onChange={() => toggle(r.id)} className="h-5 w-5 shrink-0 accent-rose-600" />
                <span className="min-w-0">
                  <span className="block truncate font-semibold">{r.name}</span>
                  <span className="block truncate text-xs text-zinc-500">
                    {[r.sub, r.items ? `${r.items} ${r.items === 1 ? "artigo" : "artigos"}` : "sem artigos"].filter(Boolean).join(" · ")}
                  </span>
                </span>
              </label>
              <Link href={r.href} className="shrink-0 px-1 py-3 text-sm text-zinc-500 underline">
                Abrir
              </Link>
            </li>
          );
        })}
        {shown.length === 0 && <li className="px-3 py-6 text-center text-sm text-zinc-500">Nada encontrado.</li>}
      </ul>

      {selected.size > 0 && (
        <div className="fixed inset-x-0 bottom-24 z-30 px-4">
          <form action={action} className="mx-auto max-w-md space-y-3 rounded-2xl bg-card p-3 shadow-2xl ring-1 ring-black/10 dark:ring-white/15">
            <input type="hidden" name="level" value={level} />
            {chosen.map((r) => (
              <input key={r.id} type="hidden" name="ids" value={r.id} />
            ))}
            {confirming && (
              <div className="space-y-2 text-sm">
                <p>
                  Apagar <strong>{chosen.length === 1 ? chosen[0].name : `${chosen.length} ${many}`}</strong>?
                  {level === "marca" && " Os modelos e variantes delas também desaparecem."}
                  {level === "modelo" && " As variantes deles também desaparecem."}
                  {level === "variante" && itemsChosen > 0 && ` Os ${itemsChosen} artigos ficam só sem variante (não são apagados).`}
                </p>
                {needsItems && (
                  <label className="flex items-start gap-2 rounded-xl bg-rose-50 p-2.5 dark:bg-rose-950/40">
                    <input type="checkbox" name="with_items" value="1" checked={withItems} onChange={(e) => setWithItems(e.target.checked)} className="mt-0.5 h-5 w-5 shrink-0 accent-rose-600" />
                    <span>
                      Apagar também {itemsChosen === 1 ? "o artigo" : `os ${itemsChosen} artigos`} (com vendas e fotos). Não dá para desfazer. Se só
                      estão no sítio errado, usa antes &ldquo;Juntar&rdquo; ao abrir.
                    </span>
                  </label>
                )}
                {state?.error && <p className="alert-error">{state.error}</p>}
              </div>
            )}
            <div className="flex gap-2">
              {confirming ? (
                <>
                  <button className="btn-danger flex-1" disabled={pending || (needsItems && !withItems)}>
                    {pending ? "A apagar…" : "Sim, apagar"}
                  </button>
                  <button type="button" className="btn-secondary" onClick={() => setConfirming(false)}>
                    Cancelar
                  </button>
                </>
              ) : (
                <button type="button" className="btn-danger flex-1" onClick={() => setConfirming(true)}>
                  Apagar {selected.size === 1 ? `1 ${one}` : `${selected.size} ${many}`}
                </button>
              )}
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
