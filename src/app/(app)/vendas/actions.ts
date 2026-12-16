"use server";

import { revalidatePath } from "next/cache";
import { parseMoney } from "@/lib/format";
import { requireUser } from "@/lib/supabase/server";

export type GoalState = { error?: string; ok?: string } | undefined;

/** Guarda a meta do mês (lucro e/ou número de vendas). Vazio = sem meta. */
export async function saveGoal(_prev: GoalState, formData: FormData): Promise<GoalState> {
  const { supabase, userId } = await requireUser();
  const profitRaw = String(formData.get("goal_profit") ?? "").trim();
  const salesRaw = String(formData.get("goal_sales") ?? "").trim();
  const profit = profitRaw ? parseMoney(profitRaw) : null;
  const sales = salesRaw ? Number(salesRaw) : null;
  if (profitRaw && !(profit !== null && profit > 0 && profit <= 1_000_000)) return { error: "A meta de lucro tem de ser um valor acima de 0 €." };
  if (salesRaw && (!Number.isInteger(sales) || sales! <= 0 || sales! > 10_000)) return { error: "O número de vendas tem de ser um número inteiro acima de 0." };

  const { error } = await supabase.from("profiles").upsert({ id: userId, goal_profit: profit, goal_sales: sales });
  if (error) {
    console.error("saveGoal", error);
    return { error: "Não foi possível guardar. Tenta outra vez." };
  }
  revalidatePath("/vendas");
  revalidatePath("/financas");
  return { ok: "Meta guardada." };
}
