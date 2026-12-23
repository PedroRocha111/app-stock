"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { TABLE, type Level } from "@/lib/catalog";
import { ImageError, sanitizeImage } from "@/lib/images";
import { cleanupOrphans } from "@/lib/cleanup";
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

const ITEM_COLUMN: Record<Level, string> = { marca: "brand_id", modelo: "model_id", variante: "variant_id" };

/** Apaga uma marca, modelo ou variante criada por engano. Só se não tiver artigos. */
export async function deleteEntity(_prev: CatalogState, formData: FormData): Promise<CatalogState> {
  const { supabase } = await requireUser();
  const { level, id, table } = parse(formData);

  const { count, error: countError } = await supabase
    .from("item_overview")
    .select("id", { count: "exact", head: true })
    .eq(ITEM_COLUMN[level], id);
  if (countError) return { error: "Não foi possível verificar os artigos. Tenta outra vez." };
  if (count) {
    return {
      error: `Tem ${count} ${count === 1 ? "artigo" : "artigos"}. Usa "Juntar" para os passar para outr${level === "modelo" ? "o" : "a"}, ou apaga os artigos primeiro.`,
    };
  }

  // Para onde voltar e que fotos apagar (incluindo as dos modelos/variantes por baixo).
  let back = "/catalogo";
  const photos: string[] = [];
  if (level === "marca") {
    const { data: b } = await supabase.from("brands").select("image_path").eq("id", id).maybeSingle();
    const { data: ms } = await supabase.from("models").select("id, image_path").eq("brand_id", id);
    const modelIds = (ms ?? []).map((m) => m.id);
    const { data: vs } = modelIds.length ? await supabase.from("variants").select("image_path").in("model_id", modelIds) : { data: [] };
    photos.push(...[b?.image_path, ...(ms ?? []).map((m) => m.image_path), ...(vs ?? []).map((v) => v.image_path)].filter(Boolean));
  } else if (level === "modelo") {
    const { data: m } = await supabase.from("models").select("brand_id, image_path").eq("id", id).maybeSingle();
    const { data: vs } = await supabase.from("variants").select("image_path").eq("model_id", id);
    if (m) back = `/catalogo/marca/${m.brand_id}`;
    photos.push(...[m?.image_path, ...(vs ?? []).map((v) => v.image_path)].filter(Boolean));
  } else {
    const { data: v } = await supabase.from("variants").select("model_id, image_path").eq("id", id).maybeSingle();
    if (v) back = `/catalogo/modelo/${v.model_id}`;
    if (v?.image_path) photos.push(v.image_path);
  }

  const { error } = await supabase.from(table).delete().eq("id", id);
  if (error) {
    console.error("deleteEntity", error);
    return { error: "Não foi possível apagar. Tenta outra vez." };
  }
  if (photos.length) await supabase.storage.from("fotos").remove(photos);
  revalidatePath("/", "layout");
  // Na página "Gerir" fica-se na mesma página.
  if (formData.get("stay") === "1") return { ok: "Apagado." };
  redirect(back);
}

export async function renameCategory(_prev: CatalogState, formData: FormData): Promise<CatalogState> {
  const { supabase } = await requireUser();
  const id = String(formData.get("id") ?? "");
  const name = String(formData.get("name") ?? "").trim().replace(/\s+/g, " ");
  if (!/^[0-9a-f-]{36}$/.test(id)) return { error: "Pedido inválido." };
  if (!name) return { error: "O nome não pode ficar vazio." };
  if (name.length > 80) return { error: "O nome pode ter no máximo 80 caracteres." };
  const { error } = await supabase.from("categories").update({ name }).eq("id", id);
  if (error) return { error: error.code === "23505" ? "Já existe uma categoria com esse nome." : "Não foi possível guardar." };
  revalidatePath("/", "layout");
  return { ok: "Guardado." };
}

/** Apaga a categoria. Os modelos que a usavam ficam sem categoria (nenhum artigo é apagado). */
export async function deleteCategory(formData: FormData) {
  const { supabase } = await requireUser();
  const id = String(formData.get("id") ?? "");
  if (/^[0-9a-f-]{36}$/.test(id)) await supabase.from("categories").delete().eq("id", id);
  revalidatePath("/", "layout");
  redirect("/catalogo/gerir?tipo=categorias");
}

const UUID = /^[0-9a-f-]{36}$/;

/**
 * Apaga várias marcas, modelos ou variantes de uma vez (página "Gerir").
 * - Sem artigos: apaga logo.
 * - Variantes com artigos: os artigos ficam só sem variante.
 * - Marcas/modelos com artigos: só com with_items=1, e aí apaga também esses artigos.
 */
export async function deleteEntities(_prev: CatalogState, formData: FormData): Promise<CatalogState> {
  const { supabase } = await requireUser();
  const level = String(formData.get("level")) as Level;
  const ids = [...new Set(formData.getAll("ids").map(String))].filter((id) => UUID.test(id)).slice(0, 500);
  const withItems = formData.get("with_items") === "1";
  if (!LEVELS.includes(level) || !ids.length) return { error: "Escolhe pelo menos um." };

  const table = TABLE[level];
  const { data: items, error: itemsError } = await supabase
    .from("item_overview")
    .select("id, image_path")
    .in(ITEM_COLUMN[level], ids);
  if (itemsError) return { error: "Não foi possível verificar os artigos. Tenta outra vez." };
  const n = items?.length ?? 0;
  if (n && level !== "variante" && !withItems) {
    return { error: `${n === 1 ? "Há 1 artigo" : `Há ${n} artigos`} nest${ids.length === 1 ? "e" : "es"}. Confirma que queres apagar também os artigos.` };
  }

  // Fotos a apagar: as próprias, as dos modelos/variantes por baixo e as dos artigos.
  const photos: (string | null)[] = [];
  const { data: own } = await supabase.from(table).select("image_path").in("id", ids);
  photos.push(...(own ?? []).map((r) => r.image_path));
  if (level === "marca") {
    const { data: ms } = await supabase.from("models").select("id, image_path").in("brand_id", ids);
    photos.push(...(ms ?? []).map((m) => m.image_path));
    const mIds = (ms ?? []).map((m) => m.id);
    if (mIds.length) {
      const { data: vs } = await supabase.from("variants").select("image_path").in("model_id", mIds);
      photos.push(...(vs ?? []).map((v) => v.image_path));
    }
  } else if (level === "modelo") {
    const { data: vs } = await supabase.from("variants").select("image_path").in("model_id", ids);
    photos.push(...(vs ?? []).map((v) => v.image_path));
  }

  if (n && level !== "variante") {
    photos.push(...(items ?? []).map((i) => i.image_path));
    const del = await supabase.from("items").delete().in("id", (items ?? []).map((i) => i.id));
    if (del.error) {
      console.error("deleteEntities items", del.error);
      return { error: "Não foi possível apagar os artigos. Tenta outra vez." };
    }
  }

  const { error } = await supabase.from(table).delete().in("id", ids);
  if (error) {
    console.error("deleteEntities", error);
    return { error: "Não foi possível apagar. Tenta outra vez." };
  }
  const files = photos.filter((p): p is string => Boolean(p));
  if (files.length) await supabase.storage.from("fotos").remove(files);
  revalidatePath("/", "layout");
  const what = ids.length === 1 ? "Apagado" : `Apagados ${ids.length}`;
  return { ok: n && level !== "variante" ? `${what}, com ${n} ${n === 1 ? "artigo" : "artigos"}.` : `${what}.` };
}

/** Apaga de uma vez todas as marcas, modelos e variantes que não têm nenhum artigo. */
// eslint-disable-next-line @typescript-eslint/no-unused-vars -- useActionState passa sempre o estado anterior
export async function cleanupCatalog(_prev: CatalogState): Promise<CatalogState> {
  const { supabase } = await requireUser();
  const n = await cleanupOrphans(supabase);
  revalidatePath("/", "layout");
  return { ok: n ? `Limpeza feita: ${n} ${n === 1 ? "apagado" : "apagados"}.` : "Não havia nada sem artigos." };
}
