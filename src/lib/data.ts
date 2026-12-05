import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Catalog, ItemOverview } from "./types";

export async function getCatalog(supabase: SupabaseClient): Promise<Catalog> {
  const [categories, brands, models, variants, platforms] = await Promise.all([
    supabase.from("categories").select("id, name").order("name"),
    supabase.from("brands").select("id, name").order("name"),
    supabase.from("models").select("id, name, brand_id, category_id").order("name"),
    supabase.from("variants").select("id, name, model_id").order("name"),
    supabase.from("platforms").select("id, name, user_id, sort_order").order("sort_order").order("name"),
  ]);
  for (const r of [categories, brands, models, variants, platforms]) {
    if (r.error) throw new Error(r.error.message);
  }
  return {
    categories: categories.data ?? [],
    brands: brands.data ?? [],
    models: models.data ?? [],
    variants: variants.data ?? [],
    platforms: platforms.data ?? [],
  };
}

export async function getItem(supabase: SupabaseClient, id: string) {
  const { data, error } = await supabase.from("item_overview").select("*").eq("id", id).maybeSingle();
  if (error) throw new Error(error.message);
  return data as ItemOverview | null;
}
