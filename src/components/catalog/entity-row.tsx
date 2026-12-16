"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { deleteEntity } from "@/app/(app)/catalogo/actions";
import type { Level } from "@/lib/catalog";

export function EntityRow({ level, id, name, sub, items, href }: { level: Level; id: string; name: string; sub: string; items: number; href: string }) {
  const [state, action, pending] = useActionState(deleteEntity, undefined);
  const [confirm, setConfirm] = useState(false);
  if (state?.ok) return null;

  return (
    <li className="card space-y-3">
      <div className="flex items-center justify-between gap-3">
        <Link href={href} className="min-w-0">
          <p className="truncate font-semibold">{name}</p>
          <p className="truncate text-xs text-zinc-500">
            {[sub, items ? `${items} ${items === 1 ? "artigo" : "artigos"}` : "sem artigos"].filter(Boolean).join(" · ")}
          </p>
        </Link>
        {items === 0 ? (
          <button type="button" className="chip shrink-0 text-rose-600" onClick={() => setConfirm((v) => !v)}>
            Apagar
          </button>
        ) : (
          <Link href={href} className="chip shrink-0">
            Abrir
          </Link>
        )}
      </div>
      {confirm && (
        <form action={action} className="space-y-2 rounded-xl bg-rose-50 p-3 text-sm dark:bg-rose-950/40">
          <input type="hidden" name="level" value={level} />
          <input type="hidden" name="id" value={id} />
          <input type="hidden" name="stay" value="1" />
          <p>
            Apagar <strong>{name}</strong>?
            {level === "marca" ? " Os modelos e variantes dela também são apagados." : level === "modelo" ? " As variantes dele também são apagadas." : ""}
          </p>
          {state?.error && <p className="alert-error">{state.error}</p>}
          <div className="flex gap-2">
            <button className="btn-danger" disabled={pending}>
              {pending ? "A apagar…" : "Sim, apagar"}
            </button>
            <button type="button" className="btn-secondary" onClick={() => setConfirm(false)}>
              Cancelar
            </button>
          </div>
        </form>
      )}
    </li>
  );
}
