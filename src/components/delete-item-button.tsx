"use client";

import { useState } from "react";
import { deleteItem } from "@/app/actions";

/** Botão "Apagar artigo" sempre visível, com um segundo toque para confirmar. */
export function DeleteItemButton({ id }: { id: string }) {
  const [confirm, setConfirm] = useState(false);
  return confirm ? (
    <form action={deleteItem} className="space-y-2 rounded-xl bg-rose-50 p-3 text-sm dark:bg-rose-950/40">
      <input type="hidden" name="item_id" value={id} />
      <p>Apagar este artigo, com a venda e a foto? Não dá para desfazer.</p>
      <div className="flex gap-2">
        <button className="btn-danger flex-1">Sim, apagar</button>
        <button type="button" className="btn-secondary" onClick={() => setConfirm(false)}>
          Não
        </button>
      </div>
    </form>
  ) : (
    <button type="button" className="btn-secondary w-full text-rose-600" onClick={() => setConfirm(true)}>
      Apagar artigo
    </button>
  );
}
