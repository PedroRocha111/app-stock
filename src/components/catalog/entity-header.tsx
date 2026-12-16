"use client";

import { startTransition, useActionState, useRef, useState } from "react";
import { deleteEntity, mergeEntity, removePhoto, renameEntity, uploadPhoto } from "@/app/(app)/catalogo/actions";
import type { Level } from "@/lib/catalog";
import { Photo } from "./photo";

const NOUN: Record<Level, string> = { marca: "marca", modelo: "modelo", variante: "variante" };

/** Reduz a foto no telemóvel antes de enviar (máx. 1200 px, JPEG). */
export async function shrink(file: File): Promise<File> {
  try {
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, 1200 / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, "image/jpeg", 0.82));
    return blob ? new File([blob], "foto.jpg", { type: "image/jpeg" }) : file;
  } catch {
    return file;
  }
}

export function EntityHeader({
  level,
  id,
  name,
  photoUrl,
  hasPhoto,
  subtitle,
  siblings,
}: {
  level: Level;
  id: string;
  name: string;
  photoUrl?: string | null;
  hasPhoto: boolean;
  subtitle?: string;
  siblings: { id: string; name: string }[];
}) {
  const [photoState, photoAction, uploading] = useActionState(uploadPhoto, undefined);
  const [renameState, renameAction, renaming] = useActionState(renameEntity, undefined);
  const [mergeState, mergeAction, merging] = useActionState(mergeEntity, undefined);
  const [deleteState, deleteAction, deleting] = useActionState(deleteEntity, undefined);
  const [busy, setBusy] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  async function onPick(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setBusy(true);
    const small = await shrink(file);
    const fd = new FormData();
    fd.set("level", level);
    fd.set("id", id);
    fd.set("photo", small);
    setBusy(false);
    startTransition(() => photoAction(fd));
    e.target.value = "";
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-4">
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="relative shrink-0"
          aria-label={hasPhoto ? "Mudar foto" : "Adicionar foto"}
        >
          <Photo url={photoUrl} name={name} size="lg" />
          <span className="absolute -right-1 -bottom-1 flex h-8 w-8 items-center justify-center rounded-full bg-zinc-900 text-sm text-white ring-2 ring-background dark:bg-white dark:text-zinc-900">
            {uploading || busy ? "…" : "+"}
          </span>
        </button>
        <input ref={inputRef} type="file" accept="image/*" className="hidden" onChange={onPick} />
        <div className="min-w-0">
          <p className="text-xs font-medium tracking-wide text-zinc-500 uppercase">{NOUN[level]}</p>
          <h1 className="text-2xl leading-tight font-bold break-words">{name}</h1>
          {subtitle && <p className="text-sm text-zinc-500">{subtitle}</p>}
        </div>
      </div>
      {photoState?.error && <p className="alert-error">{photoState.error}</p>}

      <details className="card p-0 [&_summary::-webkit-details-marker]:hidden">
        <summary className="cursor-pointer px-4 py-3 text-sm font-medium">Editar {NOUN[level]}</summary>
        <div className="space-y-4 border-t border-black/5 p-4 dark:border-white/10">
          <form action={renameAction} className="space-y-2">
            <input type="hidden" name="level" value={level} />
            <input type="hidden" name="id" value={id} />
            <label className="field">
              <span>Nome</span>
              <input name="name" defaultValue={name} required className="input" />
            </label>
            {renameState?.error && <p className="alert-error">{renameState.error}</p>}
            {renameState?.ok && <p className="alert-ok">{renameState.ok}</p>}
            <button className="btn-secondary w-full" disabled={renaming}>Guardar nome</button>
          </form>

          {siblings.length > 0 && (
            <form ref={formRef} action={mergeAction} className="space-y-2">
              <input type="hidden" name="level" value={level} />
              <input type="hidden" name="id" value={id} />
              <label className="field">
                <span>Juntar com outr{level === "marca" ? "a" : level === "variante" ? "a" : "o"} {NOUN[level]} (duplicado)</span>
                <select name="target" required defaultValue="" className="input">
                  <option value="" disabled>Escolhe…</option>
                  {siblings.map((s) => (
                    <option key={s.id} value={s.id}>{s.name}</option>
                  ))}
                </select>
              </label>
              <p className="text-xs text-zinc-500">
                Todos os artigos de &ldquo;{name}&rdquo; passam para a escolhida e &ldquo;{name}&rdquo; deixa de existir.
              </p>
              {mergeState?.error && <p className="alert-error">{mergeState.error}</p>}
              <button className="btn-secondary w-full" disabled={merging}>Juntar</button>
            </form>
          )}

          {hasPhoto && (
            <form action={removePhoto}>
              <input type="hidden" name="level" value={level} />
              <input type="hidden" name="id" value={id} />
              <button className="btn-secondary w-full">Remover foto</button>
            </form>
          )}

          <details className="border-t border-black/5 pt-3 dark:border-white/10">
            <summary className="cursor-pointer text-sm font-medium text-rose-600">Apagar {NOUN[level]}</summary>
            <form action={deleteAction} className="mt-2 space-y-2">
              <input type="hidden" name="level" value={level} />
              <input type="hidden" name="id" value={id} />
              <p className="text-xs text-zinc-500">
                Para corrigir {level === "modelo" ? "um" : "uma"} {NOUN[level]} criad{level === "modelo" ? "o" : "a"} por engano. Só dá se não tiver artigos.
              </p>
              {deleteState?.error && <p className="alert-error">{deleteState.error}</p>}
              <button className="btn-danger w-full" disabled={deleting}>
                {deleting ? "A apagar…" : `Apagar "${name}"`}
              </button>
            </form>
          </details>
        </div>
      </details>
    </div>
  );
}
