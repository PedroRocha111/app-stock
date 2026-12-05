"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { TABLE, type Level } from "@/lib/catalog";
import { ImageError, sanitizeImage } from "@/lib/images";
import { requireUser } from "@/lib/supabase/server";

export type CatalogState = { error?: string; ok?: string } | undefined;

const LEVELS: Level[] = ["marca", "modelo", "variante"];
const MERGE_FN: Record<Level, string> = { marca: "merge_brands", modelo: "merge_models", variante: "merge_variants" };

function parse(formData: FormData) {
  const level = String(formData.get("level")) as Level;
  const id = String(formData.get("id") ?? "");
  if (!LEVELS.includes(level) || !/^[0-9a-f-]{36}$/.test(id)) throw new Error("Pedido inválido");
  return { level, id, table: TABLE[level] };
}

export async function uploadPhoto(_prev: CatalogState, formData: FormData): Promise<CatalogState> {
  const { supabase, userId } = await requireUser();
  const { id, table } = parse(formData);
  const file = formData.get("photo");
  if (!(file instanceof File) || file.size === 0) return { error: "Escolhe uma foto." };
  if (file.size > 4 * 1024 * 1024) return { error: "A foto é demasiado grande (máximo 4 MB)." };

  let clean: Buffer;
  try {
    clean = await sanitizeImage(file);
  } catch (e) {
    return { error: e instanceof ImageError ? e.message : "Não foi possível processar esta foto." };
  }

  const { data: row } = await supabase.from(table).select("image_path").eq("id", id).maybeSingle();
  if (!row) return { error: "Não encontrado." };

  const path = `${userId}/${table}/${id}-${Date.now()}.jpg`;
  const up = await supabase.storage.from("fotos").upload(path, clean, { contentType: "image/jpeg" });
  if (up.error) return { error: "Não foi possível enviar a foto. Tenta outra vez." };

  const { error } = await supabase.from(table).update({ image_path: path }).eq("id", id);
  if (error) return { error: error.message };
  if (row.image_path) await supabase.storage.from("fotos").remove([row.image_path]);

  revalidatePath("/catalogo", "layout");
  return { ok: "Foto atualizada." };
}

export async function removePhoto(formData: FormData) {
  const { supabase } = await requireUser();
  const { level, id, table } = parse(formData);
  const { data: row } = await supabase.from(table).select("image_path").eq("id", id).maybeSingle();
  if (row?.image_path) {
    await supabase.from(table).update({ image_path: null }).eq("id", id);
    await supabase.storage.from("fotos").remove([row.image_path]);
  }
  revalidatePath("/catalogo", "layout");
  redirect(`/catalogo/${level}/${id}`);
}

export async function renameEntity(_prev: CatalogState, formData: FormData): Promise<CatalogState> {
  const { supabase } = await requireUser();
  const { id, table } = parse(formData);
  const name = String(formData.get("name") ?? "").trim().replace(/\s+/g, " ");
  if (!name) return { error: "O nome não pode ficar vazio." };
  const { error } = await supabase.from(table).update({ name }).eq("id", id);
  if (error) {
    if (error.code === "23505") return { error: "Já existe um com esse nome aqui. Usa \"Juntar\" em vez de mudar o nome." };
    return { error: error.message };
  }
  revalidatePath("/", "layout");
  return { ok: "Nome atualizado." };
}

export async function mergeEntity(_prev: CatalogState, formData: FormData): Promise<CatalogState> {
  const { supabase } = await requireUser();
  const { level, id } = parse(formData);
  const target = String(formData.get("target") ?? "");
  if (!/^[0-9a-f-]{36}$/.test(target)) return { error: "Escolhe com qual queres juntar." };
  const { error } = await supabase.rpc(MERGE_FN[level], { src: id, dst: target });
  if (error) return { error: error.message };
  revalidatePath("/", "layout");
  redirect(`/catalogo/${level}/${target}`);
}
