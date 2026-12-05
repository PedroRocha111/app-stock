"use server";

import type { SupabaseClient } from "@supabase/supabase-js";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/supabase/server";
import { parseMoney } from "@/lib/format";
import type { ItemCondition, ItemState } from "@/lib/types";

export type FormState = { error?: string } | undefined;

const CONDITIONS: ItemCondition[] = ["novo", "segunda_mao"];
const STATES: ItemState[] = ["novo", "como_novo", "usado", "com_defeito"];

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
  const { supabase } = await requireUser();

  const id = clean(formData.get("id")) || null;
  const categoryName = clean(formData.get("category"));
  const brandName = clean(formData.get("brand"));
  const modelName = clean(formData.get("model"));
  const variantName = clean(formData.get("variant"));
  const condition = clean(formData.get("condition")) as ItemCondition;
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
  if (!CONDITIONS.includes(condition)) return { error: "Escolhe a condição." };
  if (!STATES.includes(state)) return { error: "Escolhe o estado." };
  if (!/^\d{4}-\d{2}-\d{2}$/.test(purchaseDate)) return { error: "Indica a data de compra." };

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
      condition,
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
  } catch (e) {
    return { error: `Não foi possível guardar: ${(e as Error).message}` };
  }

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

  if (!itemId) return { error: "Artigo em falta." };
  if (salePrice === null || Number.isNaN(salePrice))
    return { error: "Indica o preço de venda (ex: 40 ou 39,90)." };
  if (Number.isNaN(fees) || Number.isNaN(shipping)) return { error: "Taxas ou portes inválidos." };
  if (!/^\d{4}-\d{2}-\d{2}$/.test(saleDate)) return { error: "Indica a data da venda." };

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
  if (error) return { error: `Não foi possível registar a venda: ${error.message}` };

  revalidatePath("/", "layout");
  redirect(`/items/${itemId}`);
}

export async function undoSale(formData: FormData) {
  const { supabase } = await requireUser();
  const itemId = clean(formData.get("item_id"));
  await supabase.from("sales").delete().eq("item_id", itemId);
  revalidatePath("/", "layout");
  redirect(`/items/${itemId}`);
}

export async function deleteItem(formData: FormData) {
  const { supabase } = await requireUser();
  const itemId = clean(formData.get("item_id"));
  await supabase.from("items").delete().eq("id", itemId);
  revalidatePath("/", "layout");
  redirect("/");
}

export async function signOut() {
  const { supabase } = await requireUser();
  await supabase.auth.signOut();
  redirect("/login");
}
