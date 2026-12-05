"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { isAccountType } from "@/lib/account";
import { requireUser } from "@/lib/supabase/server";

export type ProfileState = { error?: string; ok?: string } | undefined;

const clean = (v: FormDataEntryValue | null) => String(v ?? "").trim().replace(/\s+/g, " ");

export async function updateProfile(_prev: ProfileState, formData: FormData): Promise<ProfileState> {
  const { supabase, userId } = await requireUser();
  const fullName = clean(formData.get("full_name"));
  const type = clean(formData.get("account_type"));
  const isBusiness = type === "micro" || type === "empresa";
  const businessName = isBusiness ? clean(formData.get("business_name")) || null : null;
  const phone = type === "empresa" ? clean(formData.get("phone")) || null : null;

  if (!fullName) return { error: "Escreve o teu nome." };
  if (fullName.length > 100) return { error: "O nome é demasiado comprido." };
  if (!isAccountType(type)) return { error: "Escolhe o tipo de conta." };
  if (businessName && businessName.length > 120) return { error: "O nome do negócio é demasiado comprido." };
  if (phone && !/^\+?[0-9 ]{6,20}$/.test(phone)) return { error: "O telefone só pode ter números (ex: +351 912 345 678)." };

  const { error } = await supabase
    .from("profiles")
    .upsert({ id: userId, full_name: fullName, account_type: type, business_name: businessName, phone });
  if (error) {
    console.error("updateProfile", error);
    return { error: "Não foi possível guardar o perfil. Tenta outra vez." };
  }
  revalidatePath("/perfil");
  return { ok: "Perfil guardado." };
}

export async function deleteAccount(_prev: ProfileState, formData: FormData): Promise<ProfileState> {
  const { supabase, userId } = await requireUser();
  if (clean(formData.get("confirm")).toUpperCase() !== "APAGAR") return { error: "Escreve APAGAR para confirmar." };

  // 1) Fotos: o armazenamento não é apagado em cascata, por isso removemos primeiro.
  for (const folder of ["brands", "models", "variants"]) {
    const prefix = `${userId}/${folder}`;
    for (;;) {
      const { data, error } = await supabase.storage.from("fotos").list(prefix, { limit: 100 });
      if (error || !data?.length) break;
      const { error: rmError } = await supabase.storage.from("fotos").remove(data.map((f) => `${prefix}/${f.name}`));
      if (rmError) return { error: "Não foi possível apagar as fotos. Tenta outra vez." };
      if (data.length < 100) break;
    }
  }

  // 2) Conta e todos os dados (em cascata).
  const { error } = await supabase.rpc("delete_my_account");
  if (error) {
    console.error("deleteAccount", error);
    return { error: "Não foi possível apagar a conta. Tenta outra vez." };
  }
  await supabase.auth.signOut({ scope: "local" });
  redirect("/login?conta=apagada");
}
