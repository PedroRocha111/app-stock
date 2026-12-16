import type { ItemOverview } from "./types";

/** Minúsculas e sem acentos. */
export const norm = (t: string) => t.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

// Singular simples: "casacos" → "casaco", "telemoveis" → "telemovel", "calcoes" → "calcao".
const stem = (w: string) =>
  w.length <= 3 ? w : w.endsWith("eis") ? w.slice(0, -2) + "l" : w.endsWith("oes") ? w.slice(0, -3) + "ao" : w.endsWith("s") ? w.slice(0, -1) : w;

const tokens = (t: string) => norm(t).split(/[^a-z0-9]+/).filter(Boolean).map(stem);

/**
 * Pesquisa: cada palavra tem de aparecer na marca, modelo, variante, categoria ou notas.
 * Ignora maiúsculas, acentos e plurais ("casacos" encontra um casaco da Dickies).
 */
export function matchItems<T extends Pick<ItemOverview, "brand_name" | "model_name" | "variant_name" | "category_name" | "notes">>(
  items: T[],
  q: string,
): T[] {
  const words = tokens(q);
  if (!words.length) return items;
  return items.filter((i) => {
    const hay = tokens([i.brand_name, i.model_name, i.variant_name, i.category_name, i.notes].filter(Boolean).join(" ")).join(" ");
    return words.every((w) => hay.includes(w));
  });
}
