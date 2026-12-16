"use client";

import { useActionState, useState } from "react";
import { deleteCategory, renameCategory } from "@/app/(app)/catalogo/actions";

export function CategoryRow({ id, name, models, items }: { id: string; name: string; models: number; items: number }) {
  const [state, action, pending] = useActionState(renameCategory, undefined);
  const [editing, setEditing] = useState(false);
  const [confirm, setConfirm] = useState(false);

  return (
    <li className="card space-y-3">
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate font-semibold">{name}</p>
          <p className="text-xs text-zinc-500">
            {models} {models === 1 ? "modelo" : "modelos"} · {items} {items === 1 ? "artigo" : "artigos"}
          </p>
        </div>
        <div className="flex shrink-0 gap-2">
          <button type="button" className="chip" onClick={() => { setEditing((v) => !v); setConfirm(false); }}>
            Mudar nome
          </button>
          <button type="button" className="chip text-rose-600" onClick={() => { setConfirm((v) => !v); setEditing(false); }}>
            Apagar
          </button>
        </div>
      </div>

      {editing && (
        <form action={action} className="flex gap-2">
          <input type="hidden" name="id" value={id} />
          <input name="name" defaultValue={name} maxLength={80} required className="input flex-1" aria-label="Novo nome" />
          <button className="btn-primary" disabled={pending}>
            {pending ? "A guardar…" : "Guardar"}
          </button>
        </form>
      )}
      {editing && state?.error && <p className="alert-error">{state.error}</p>}

      {confirm && (
        <form action={deleteCategory} className="space-y-2 rounded-xl bg-rose-50 p-3 text-sm dark:bg-rose-950/40">
          <input type="hidden" name="id" value={id} />
          <p>
            Apagar <strong>{name}</strong>?{" "}
            {models > 0 ? `Os ${models === 1 ? "modelo fica" : `${models} modelos ficam`} sem categoria.` : "Não está a ser usada."}
          </p>
          <div className="flex gap-2">
            <button className="btn-danger">Sim, apagar</button>
            <button type="button" className="btn-secondary" onClick={() => setConfirm(false)}>
              Cancelar
            </button>
          </div>
        </form>
      )}
    </li>
  );
}
