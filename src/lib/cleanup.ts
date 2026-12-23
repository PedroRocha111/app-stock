import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";

/**
 * Apaga marcas, modelos e variantes que ficaram sem nenhum artigo (vendido ou em stock).
 * No catálogo só se criam ao registar artigos, por isso os que ficam vazios são enganos
 * (ex: escreveste "Dikies", corrigiste o artigo para "Dickies" e a "Dikies" ficou lá).
 * Devolve quantos apagou.
 */
export async function cleanupOrphans(supabase: SupabaseClient) {
  const [brandsRes, modelsRes, variantsRes, itemsRes] = await Promise.all([
    supabase.from("brands").select("id, image_path"),
    supabase.from("models").select("id, brand_id, image_path"),
    supabase.from("variants").select("id, model_id, image_path"),
    supabase.from("items").select("model_id, variant_id"),
  ]);
  if (brandsRes.error || modelsRes.error || variantsRes.error || itemsRes.error) return 0;
  const items = itemsRes.data ?? [];
  const usedModels = new Set(items.map((i) => i.model_id));
  const usedVariants = new Set(items.map((i) => i.variant_id).filter(Boolean));
  const models = modelsRes.data ?? [];
  const usedBrands = new Set(models.filter((m) => usedModels.has(m.id)).map((m) => m.brand_id));

  const brands = (brandsRes.data ?? []).filter((b) => !usedBrands.has(b.id));
  const goneBrandIds = new Set(brands.map((b) => b.id));
  const orphanModels = models.filter((m) => !usedModels.has(m.id) && !goneBrandIds.has(m.brand_id));
  const goneModelIds = new Set([...orphanModels.map((m) => m.id), ...models.filter((m) => goneBrandIds.has(m.brand_id)).map((m) => m.id)]);
  const variants = (variantsRes.data ?? []).filter((v) => !usedVariants.has(v.id));
  const orphanVariants = variants.filter((v) => !goneModelIds.has(v.model_id));

  const photos = [
    ...brands.map((b) => b.image_path),
    ...models.filter((m) => goneModelIds.has(m.id)).map((m) => m.image_path),
    ...variants.map((v) => v.image_path),
  ].filter((p): p is string => Boolean(p));

  // Apagar uma marca apaga os modelos e variantes dela; apagar um modelo, as variantes.
  if (brands.length) await supabase.from("brands").delete().in("id", brands.map((b) => b.id));
  if (orphanModels.length) await supabase.from("models").delete().in("id", orphanModels.map((m) => m.id));
  if (orphanVariants.length) await supabase.from("variants").delete().in("id", orphanVariants.map((v) => v.id));
  if (photos.length) await supabase.storage.from("fotos").remove(photos);
  return brands.length + orphanModels.length + orphanVariants.length;
}
