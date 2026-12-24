"use server";

import type { SupabaseClient } from "@supabase/supabase-js";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/supabase/server";
import { parseMoney } from "@/lib/format";
import { STATES, type ItemState } from "@/lib/types";
import { ImageError, sanitizeImage } from "@/lib/images";
import { cleanupOrphans } from "@/lib/cleanup";

export type FormState = { error?: string } | undefined;

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const isUuid = (v: string | null) => v === null || UUID.test(v);
const MAX_NAME = 80;
const MAX_NOTES = 2000;

/** Datas razoáveis: entre 2000 e amanhã (evita datas inventadas que estragam as contas). */
function isSaneDate(v: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(v)) return false;
  const t = Date.parse(`${v}T00:00:00Z`);
  return Number.isFinite(t) && t >= Date.parse("2000-01-01T00:00:00Z") && t <= Date.now() + 86_400_000;
}

/** 2026-12-24 → 24/12/2026 */
const pt = (d: string) => d.split("-").reverse().join("/");

function clean(raw: FormDataEntryValue | null) {
  return String(raw ?? "").trim().replace(/\s+/g, " ");
}

function escapeLike(s: string) {
  return s.replace(/[\\%_]/g, (c) => `\\${c}`);
}

/**
 * Procura uma linha pelo nome (sem distinguir maiúsculas/minúsculas) e cria-a se não existir.
 * É isto que mantém "osprey", "Osprey " e "OSPREY" como a mesma marca.
 */
async function findOrCreate(
  supabase: SupabaseClient,
  table: "categories" | "brands" | "models" | "variants",
  name: string,
  scope: Record<string, string | null> = {},
): Promise<{ id: string; category_id?: string | null }> {
  const select = table === "models" ? "id, category_id" : "id";
  const find = async () => {
    let q = supabase.from(table).select(select).ilike("name", escapeLike(name));
    for (const [k, v] of Object.entries(scope)) {
      if (k === "category_id") continue; // não faz parte da identidade do modelo
      q = v === null ? q.is(k, null) : q.eq(k, v);
    }
    const { data, error } = await q.limit(1).maybeSingle();
    if (error) throw new Error(error.message);
    return data as unknown as { id: string; category_id?: string | null } | null;
  };

  const existing = await find();
  if (existing) return existing;

  const { data, error } = await supabase
    .from(table)
    .insert({ name, ...scope })
    .select(select)
    .single();
  if (error) {
    // Outro pedido pode ter criado a mesma linha entretanto.
    const again = await find();
    if (again) return again;
    throw new Error(error.message);
  }
  return data as unknown as { id: string; category_id?: string | null };
}

export async function saveItem(_prev: FormState, formData: FormData): Promise<FormState> {
  const { supabase, userId } = await requireUser();

  const id = clean(formData.get("id")) || null;
  const categoryName = clean(formData.get("category"));
  const brandName = clean(formData.get("brand"));
  const modelName = clean(formData.get("model"));
  const variantName = clean(formData.get("variant"));
  const state = clean(formData.get("state")) as ItemState;
  const purchasePrice = parseMoney(formData.get("purchase_price"));
  const askingPrice = parseMoney(formData.get("asking_price"));
  const purchaseDate = clean(formData.get("purchase_date"));
  const purchasePlatformId = clean(formData.get("purchase_platform_id")) || null;
  const notes = String(formData.get("notes") ?? "").trim() || null;
  const listed = formData.getAll("listed").map(String).filter(Boolean);

  if (!brandName) return { error: "Indica a marca." };
  if (!modelName) return { error: "Indica o modelo." };
  if (purchasePrice === null || Number.isNaN(purchasePrice))
    return { error: "Indica um preço de compra válido (ex: 25 ou 25,50)." };
  if (Number.isNaN(askingPrice)) return { error: "O preço anunciado não é válido." };
  if (!STATES.includes(state)) return { error: "Escolhe o estado." };
  if (!isSaneDate(purchaseDate)) return { error: "Indica uma data de compra válida." };
  if ([categoryName, brandName, modelName, variantName].some((n) => n.length > MAX_NAME))
    return { error: `Os nomes podem ter no máximo ${MAX_NAME} caracteres.` };
  if (notes && notes.length > MAX_NOTES) return { error: `As notas podem ter no máximo ${MAX_NOTES} caracteres.` };
  if (!isUuid(id) || !isUuid(purchasePlatformId) || !listed.every(isUuid) || listed.length > 20)
    return { error: "Pedido inválido." };
  // Num artigo já vendido, a compra não pode ficar depois da venda.
  if (id) {
    const { data: sale } = await supabase.from("sales").select("sale_date").eq("item_id", id).maybeSingle();
    if (sale && purchaseDate > sale.sale_date)
      return { error: `A data de compra não pode ser depois da data de venda (${pt(sale.sale_date)}).` };
  }

  // Foto (opcional): limpa no servidor antes de gravar qualquer coisa.
  const photo = formData.get("photo");
  const removePhoto = formData.get("remove_photo") === "1";
  let photoBuffer: Buffer | null = null;
  if (photo instanceof File && photo.size > 0) {
    if (photo.size > 4 * 1024 * 1024) return { error: "A foto é demasiado grande (máximo 4 MB)." };
    try {
      photoBuffer = await sanitizeImage(photo);
    } catch (e) {
      return { error: e instanceof ImageError ? e.message : "Não foi possível processar a foto." };
    }
  }

  let itemId = id;
  try {
    const category = categoryName ? await findOrCreate(supabase, "categories", categoryName) : null;
    const brand = await findOrCreate(supabase, "brands", brandName);
    const model = await findOrCreate(supabase, "models", modelName, {
      brand_id: brand.id,
      category_id: category?.id ?? null,
    });
    if (category && model.category_id !== category.id) {
      await supabase.from("models").update({ category_id: category.id }).eq("id", model.id);
    }
    const variant = variantName
      ? await findOrCreate(supabase, "variants", variantName, { model_id: model.id })
      : null;

    const row = {
      model_id: model.id,
      variant_id: variant?.id ?? null,
      state,
      purchase_price: purchasePrice,
      purchase_date: purchaseDate,
      purchase_platform_id: purchasePlatformId,
      asking_price: askingPrice,
      notes,
    };

    if (itemId) {
      const { error } = await supabase.from("items").update(row).eq("id", itemId);
      if (error) throw new Error(error.message);
    } else {
      const { data, error } = await supabase.from("items").insert(row).select("id").single();
      if (error) throw new Error(error.message);
      itemId = data.id as string;
    }

    // Plataformas onde está anunciado: substitui a lista.
    const del = await supabase.from("item_listings").delete().eq("item_id", itemId);
    if (del.error) throw new Error(del.error.message);
    if (listed.length) {
      const ins = await supabase
        .from("item_listings")
        .insert(listed.map((platform_id) => ({ item_id: itemId, platform_id })));
      if (ins.error) throw new Error(ins.error.message);
    }

    if (photoBuffer || removePhoto) {
      const { data: current } = await supabase.from("items").select("image_path").eq("id", itemId).maybeSingle();
      let newPath: string | null = null;
      if (photoBuffer) {
        newPath = `${userId}/items/${itemId}-${Date.now()}.jpg`;
        const up = await supabase.storage.from("fotos").upload(newPath, photoBuffer, { contentType: "image/jpeg" });
        if (up.error) throw new Error(up.error.message);
      }
      const upd = await supabase.from("items").update({ image_path: newPath }).eq("id", itemId);
      if (upd.error) {
        if (newPath) await supabase.storage.from("fotos").remove([newPath]);
        throw new Error(upd.error.message);
      }
      if (current?.image_path) await supabase.storage.from("fotos").remove([current.image_path]);
    }
  } catch (e) {
    console.error("saveItem", e);
    return { error: "Não foi possível guardar. Verifica os dados e tenta outra vez." };
  }

  // Se mudaste a marca/modelo/variante do artigo, a antiga pode ter ficado vazia.
  await cleanupOrphans(supabase);
  revalidatePath("/", "layout");
  redirect(`/items/${itemId}`);
}

export async function sellItem(_prev: FormState, formData: FormData): Promise<FormState> {
  const { supabase } = await requireUser();

  const itemId = clean(formData.get("item_id"));
  const salePrice = parseMoney(formData.get("sale_price"));
  const fees = parseMoney(formData.get("fees")) ?? 0;
  const shipping = parseMoney(formData.get("shipping_cost")) ?? 0;
  const platformId = clean(formData.get("platform_id")) || null;
  const saleDate = clean(formData.get("sale_date"));

  if (!itemId || !isUuid(itemId) || !isUuid(platformId)) return { error: "Artigo em falta." };
  if (salePrice === null || Number.isNaN(salePrice))
    return { error: "Indica o preço de venda (ex: 40 ou 39,90)." };
  if (Number.isNaN(fees) || Number.isNaN(shipping)) return { error: "Taxas ou portes inválidos." };
  if (!isSaneDate(saleDate)) return { error: "Indica uma data de venda válida." };
  const { data: bought } = await supabase.from("items").select("purchase_date").eq("id", itemId).maybeSingle();
  if (!bought) return { error: "Artigo em falta." };
  if (saleDate < bought.purchase_date)
    return { error: `A data de venda não pode ser antes da data de compra (${pt(bought.purchase_date)}).` };

  const { error } = await supabase.from("sales").upsert(
    {
      item_id: itemId,
      sale_price: salePrice,
      fees,
      shipping_cost: shipping,
      platform_id: platformId,
      sale_date: saleDate,
    },
    { onConflict: "item_id" },
  );
  if (error) {
    console.error("sellItem", error);
    return { error: "Não foi possível registar a venda. Verifica os dados e tenta outra vez." };
  }

  revalidatePath("/", "layout");
  redirect(`/items/${itemId}`);
}

export async function undoSale(formData: FormData) {
  const { supabase } = await requireUser();
  const itemId = clean(formData.get("item_id"));
  if (!isUuid(itemId)) redirect("/");
  await supabase.from("sales").delete().eq("item_id", itemId);
  revalidatePath("/", "layout");
  redirect(`/items/${itemId}`);
}

export async function deleteItem(formData: FormData) {
  const { supabase } = await requireUser();
  const itemId = clean(formData.get("item_id"));
  if (!isUuid(itemId)) redirect("/");
  const { data: current } = await supabase.from("items").select("image_path").eq("id", itemId).maybeSingle();
  const { error } = await supabase.from("items").delete().eq("id", itemId);
  if (!error && current?.image_path) await supabase.storage.from("fotos").remove([current.image_path]);
  if (!error) await cleanupOrphans(supabase);
  revalidatePath("/", "layout");
  redirect("/");
}

export async function signOut() {
  const { supabase } = await requireUser();
  await supabase.auth.signOut();
  redirect("/login");
}

export type DeleteItemsState = { error?: string; ok?: string } | undefined;

/** Apaga vários artigos de uma vez (com vendas e fotos). */
export async function deleteItems(_prev: DeleteItemsState, formData: FormData): Promise<DeleteItemsState> {
  const { supabase } = await requireUser();
  const ids = [...new Set(formData.getAll("ids").map((v) => clean(v)))].filter(isUuid).slice(0, 1000);
  if (!ids.length) return { error: "Escolhe pelo menos um artigo." };
  const { data: rows } = await supabase.from("items").select("id, image_path").in("id", ids);
  const { error } = await supabase.from("items").delete().in("id", ids);
  if (error) {
    console.error("deleteItems", error);
    return { error: "Não foi possível apagar. Tenta outra vez." };
  }
  const photos = (rows ?? []).map((r) => r.image_path).filter((p): p is string => Boolean(p));
  if (photos.length) await supabase.storage.from("fotos").remove(photos);
  await cleanupOrphans(supabase);
  revalidatePath("/", "layout");
  return { ok: ids.length === 1 ? "Artigo apagado." : `${ids.length} artigos apagados.` };
}
