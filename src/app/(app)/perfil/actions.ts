"use server";

import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { PHONE_RE, isAccountType } from "@/lib/account";
import { ImageError, sanitizeImage } from "@/lib/images";
import { requireUser } from "@/lib/supabase/server";
import { verifyPassword } from "@/lib/supabase/verify";

export type ProfileState = { error?: string; ok?: string } | undefined;

const clean = (v: FormDataEntryValue | null) => String(v ?? "").trim().replace(/\s+/g, " ");

/** O Postgres/PostgREST diz isto quando a tabela ainda não existe (SQL por correr). */
function missingTable(error: { code?: string } | null) {
  return error?.code === "42P01" || error?.code === "PGRST205";
}
const MISSING_SQL = "Falta atualizar a base de dados: corre os ficheiros 0005_perfil.sql e 0006_perfil_v2.sql no Supabase.";

export async function updateProfile(_prev: ProfileState, formData: FormData): Promise<ProfileState> {
  const { supabase, userId } = await requireUser();
  const fullName = clean(formData.get("full_name"));
  const lastName = clean(formData.get("last_name"));
  const type = clean(formData.get("account_type"));
  const isBusiness = type === "micro" || type === "empresa";
  const businessName = isBusiness ? clean(formData.get("business_name")) || null : null;
  const phone = type === "empresa" ? clean(formData.get("phone")) || null : null;

  if (!fullName) return { error: "Escreve o teu nome." };
  if (!lastName) return { error: "Escreve o teu apelido." };
  if (fullName.length > 100 || lastName.length > 100) return { error: "O nome ou o apelido são demasiado compridos." };
  if (!isAccountType(type)) return { error: "Escolhe o tipo de conta." };
  if (businessName && businessName.length > 120) return { error: "O nome do negócio é demasiado comprido." };
  if (phone && !PHONE_RE.test(phone)) return { error: "O telefone só pode ter números (ex: +351 912 345 678)." };

  const { error } = await supabase
    .from("profiles")
    .upsert({ id: userId, full_name: fullName, last_name: lastName, account_type: type, business_name: businessName, phone });
  if (error) {
    console.error("updateProfile", error);
    return { error: missingTable(error) ? MISSING_SQL : "Não foi possível guardar o perfil. Tenta outra vez." };
  }
  revalidatePath("/perfil");
  return { ok: "Perfil guardado." };
}

export async function changePassword(_prev: ProfileState, formData: FormData): Promise<ProfileState> {
  const { supabase, email } = await requireUser();
  const current = String(formData.get("current") ?? "");
  const password = String(formData.get("password") ?? "");
  const confirm = String(formData.get("confirm") ?? "");

  if (!current) return { error: "Escreve a palavra-passe atual." };
  if (password.length < 8) return { error: "A nova palavra-passe deve ter pelo menos 8 caracteres." };
  if (password !== confirm) return { error: "As duas palavras-passe novas não são iguais." };
  if (password === current) return { error: "A nova palavra-passe tem de ser diferente da atual." };
  if (!(await verifyPassword(email, current))) return { error: "A palavra-passe atual está errada." };

  const { error } = await supabase.auth.updateUser({ password });
  if (error) {
    if (/weak|pwned|leaked/i.test(error.message)) return { error: "Essa palavra-passe é demasiado fraca ou conhecida. Escolhe outra." };
    console.error("changePassword", error);
    return { error: "Não foi possível mudar a palavra-passe. Tenta outra vez." };
  }
  return { ok: "Palavra-passe alterada." };
}

/** Para quem não se lembra da palavra-passe atual: envia o link de recuperação para o email da conta. */
// eslint-disable-next-line @typescript-eslint/no-unused-vars -- assinatura exigida por useActionState
export async function sendPasswordEmail(_prev: ProfileState): Promise<ProfileState> {
  const { supabase, email } = await requireUser();
  const h = await headers();
  const origin = h.get("origin") ?? `https://${h.get("host")}`;
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${origin}/auth/callback?next=/nova-palavra-passe`,
  });
  if (error) {
    if (/rate limit/i.test(error.message)) return { error: "Pediste demasiados emails seguidos. Espera uns minutos." };
    return { error: "Não foi possível enviar o email agora. Tenta daqui a uns minutos." };
  }
  return { ok: `Enviámos um link para ${email}. Abre-o para escolheres uma nova palavra-passe.` };
}

export async function uploadAvatar(_prev: ProfileState, formData: FormData): Promise<ProfileState> {
  const { supabase, userId } = await requireUser();
  const file = formData.get("photo");
  if (!(file instanceof File) || file.size === 0) return { error: "Escolhe uma foto." };
  if (file.size > 4 * 1024 * 1024) return { error: "A foto é demasiado grande (máximo 4 MB)." };

  let image: Buffer;
  try {
    image = await sanitizeImage(file, { square: 512 });
  } catch (e) {
    return { error: e instanceof ImageError ? e.message : "Não foi possível processar esta foto." };
  }

  const { data: row, error: readError } = await supabase.from("profiles").select("avatar_path").eq("id", userId).maybeSingle();
  if (readError) return { error: missingTable(readError) || readError.code === "42703" ? MISSING_SQL : "Não foi possível guardar a foto." };

  const path = `${userId}/avatar/${Date.now()}.jpg`;
  const up = await supabase.storage.from("fotos").upload(path, image, { contentType: "image/jpeg" });
  if (up.error) return { error: "Não foi possível enviar a foto. Tenta outra vez." };

  const { error } = await supabase.from("profiles").upsert({ id: userId, avatar_path: path });
  if (error) {
    await supabase.storage.from("fotos").remove([path]);
    return { error: "Não foi possível guardar a foto. Tenta outra vez." };
  }
  if (row?.avatar_path) await supabase.storage.from("fotos").remove([row.avatar_path]);
  revalidatePath("/perfil");
  return { ok: "Foto atualizada." };
}

export async function removeAvatar() {
  const { supabase, userId } = await requireUser();
  const { data: row } = await supabase.from("profiles").select("avatar_path").eq("id", userId).maybeSingle();
  if (row?.avatar_path) {
    await supabase.from("profiles").update({ avatar_path: null }).eq("id", userId);
    await supabase.storage.from("fotos").remove([row.avatar_path]);
  }
  revalidatePath("/perfil");
}

export async function deleteAccount(_prev: ProfileState, formData: FormData): Promise<ProfileState> {
  const { supabase, userId, email } = await requireUser();
  if (clean(formData.get("confirm")).toUpperCase() !== "APAGAR") return { error: "Escreve APAGAR para confirmar." };
  if (!(await verifyPassword(email, String(formData.get("password") ?? ""))))
    return { error: "A palavra-passe está errada." };

  // 1) Fotos: o armazenamento não é apagado em cascata, por isso removemos primeiro.
  for (const folder of ["brands", "models", "variants", "items", "avatar"]) {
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

/**
 * "Começar do zero": apaga todos os artigos, vendas, marcas, modelos, variantes, categorias
 * e as fotos deles. A conta, o perfil e as plataformas ficam. Útil depois de testar com dados fictícios.
 */
export async function resetData(_prev: ProfileState, formData: FormData): Promise<ProfileState> {
  const { supabase, userId } = await requireUser();
  if (clean(formData.get("confirm")).toUpperCase() !== "APAGAR") return { error: "Escreve APAGAR para confirmar." };

  // Artigos primeiro (as vendas e anúncios vão com eles), depois o catálogo.
  const steps = [
    supabase.from("items").delete().eq("user_id", userId),
    supabase.from("brands").delete().eq("user_id", userId),
    supabase.from("categories").delete().eq("user_id", userId),
  ];
  for (const step of steps) {
    const { error } = await step;
    if (error) {
      console.error("resetData", error);
      return { error: "Não foi possível apagar tudo. Tenta outra vez." };
    }
  }

  for (const folder of ["brands", "models", "variants", "items"]) {
    const prefix = `${userId}/${folder}`;
    for (;;) {
      const { data, error } = await supabase.storage.from("fotos").list(prefix, { limit: 100 });
      if (error || !data?.length) break;
      await supabase.storage.from("fotos").remove(data.map((f) => `${prefix}/${f.name}`));
      if (data.length < 100) break;
    }
  }
  revalidatePath("/", "layout");
  return { ok: "Pronto! Está tudo limpo. Podes começar a registar os artigos reais." };
}
