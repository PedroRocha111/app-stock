export type ItemCondition = "novo" | "segunda_mao";
export type ItemState = "novo" | "como_novo" | "usado" | "com_defeito";
export type ItemStatus = "em_stock" | "vendido";

export const CONDITION_LABELS: Record<ItemCondition, string> = {
  novo: "Novo",
  segunda_mao: "Segunda mão",
};

export const STATE_LABELS: Record<ItemState, string> = {
  novo: "Novo",
  como_novo: "Como novo",
  usado: "Usado",
  com_defeito: "Com defeito",
};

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
  condition: ItemCondition;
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
  all_platform_ids: string[];
};

export type Catalog = {
  categories: Category[];
  brands: Brand[];
  models: Model[];
  variants: Variant[];
  platforms: Platform[];
};
