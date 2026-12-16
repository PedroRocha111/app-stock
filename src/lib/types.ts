export type ItemState =
  | "novo_com_etiqueta"
  | "novo_sem_etiqueta"
  | "muito_bom"
  | "bom"
  | "satisfatorio"
  | "com_defeito";
export type ItemStatus = "em_stock" | "vendido";

/** Níveis de estado, pela ordem em que aparecem (iguais aos da Vinted). */
export const STATE_LABELS: Record<ItemState, string> = {
  novo_com_etiqueta: "Novo com etiqueta",
  novo_sem_etiqueta: "Novo sem etiqueta",
  muito_bom: "Muito bom",
  bom: "Bom",
  satisfatorio: "Satisfatório",
  com_defeito: "Com defeito",
};

export const STATE_HINTS: Record<ItemState, string> = {
  novo_com_etiqueta: "Nunca usado, com etiquetas ou na caixa",
  novo_sem_etiqueta: "Nunca usado, sem etiquetas",
  muito_bom: "Pouco usado, sem defeitos visíveis",
  bom: "Usado, com sinais ligeiros de uso",
  satisfatorio: "Bastante usado, com sinais visíveis",
  com_defeito: "Tem defeitos ou serve para peças",
};

export const STATES = Object.keys(STATE_LABELS) as ItemState[];

export const STATUS_LABELS: Record<ItemStatus, string> = {
  em_stock: "Em stock",
  vendido: "Vendido",
};

export type Platform = { id: string; name: string; user_id: string | null; sort_order: number };
export type Category = { id: string; name: string };
export type Brand = { id: string; name: string };
export type Model = { id: string; name: string; brand_id: string; category_id: string | null };
export type Variant = { id: string; name: string; model_id: string };

/** Uma linha da vista `item_overview`. */
export type ItemOverview = {
  id: string;
  status: ItemStatus;
  state: ItemState;
  purchase_price: number;
  purchase_date: string;
  purchase_platform_id: string | null;
  purchase_platform_name: string | null;
  asking_price: number | null;
  notes: string | null;
  created_at: string;
  model_id: string;
  model_name: string;
  brand_id: string;
  brand_name: string;
  category_id: string | null;
  category_name: string | null;
  variant_id: string | null;
  variant_name: string | null;
  sale_id: string | null;
  sale_price: number | null;
  fees: number | null;
  shipping_cost: number | null;
  sale_date: string | null;
  sale_platform_id: string | null;
  sale_platform_name: string | null;
  net_profit: number | null;
  listed_platform_ids: string[];
  image_path: string | null;
  all_platform_ids: string[];
};

export type Catalog = {
  categories: Category[];
  brands: Brand[];
  models: Model[];
  variants: Variant[];
  platforms: Platform[];
};
