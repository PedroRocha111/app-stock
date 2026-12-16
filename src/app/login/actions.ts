"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { createClient, requireUser } from "@/lib/supabase/server";
import { PHONE_RE, TERMS_VERSION, isAccountType } from "@/lib/account";

export type AuthState =
  | {
      error?: string;
      message?: string;
      email?: string;
      name?: string;
      lastName?: string;
      type?: string;
      businessName?: string;
      phone?: string;
    }
  | undefined;

async function origin() {
  const h = await headers();
  return h.get("origin") ?? `https://${h.get("host")}`;
}

export async function signIn(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  if (!email || !password) return { error: "Preenche o email e a palavra-passe.", email };

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) return { error: traduzir(error.message), email };
  redirect("/");
}

export async function signUp(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const clean = (k: string) => String(formData.get(k) ?? "").trim().replace(/\s+/g, " ");
  const email = clean("email");
  const password = String(formData.get("password") ?? "");
  const confirm = String(formData.get("confirm") ?? "");
  const name = clean("full_name");
  const lastName = clean("last_name");
  const type = clean("account_type");
  const businessName = type === "micro" || type === "empresa" ? clean("business_name") : "";
  const phone = type === "empresa" ? clean("phone") : "";
  const back = { email, name, lastName, type, businessName, phone };

  if (!name) return { error: "Escreve o teu nome.", ...back };
  if (!lastName) return { error: "Escreve o teu apelido.", ...back };
  if (name.length > 100 || lastName.length > 100) return { error: "O nome ou o apelido são demasiado compridos.", ...back };
  if (!isAccountType(type)) return { error: "Escolhe o tipo de conta.", ...back };
  if (businessName.length > 120) return { error: "O nome do negócio é demasiado comprido.", ...back };
  if (phone && !PHONE_RE.test(phone)) return { error: "O telefone só pode ter números (ex: +351 912 345 678).", ...back };
  if (!email || !password) return { error: "Preenche o email e a palavra-passe.", ...back };
  if (password.length < 8) return { error: "A palavra-passe deve ter pelo menos 8 caracteres.", ...back };
  if (password !== confirm) return { error: "As duas palavras-passe não são iguais.", ...back };
  if (formData.get("terms") !== "on")
    return { error: "Para criar conta tens de aceitar os Termos de Utilização e a Política de Privacidade.", ...back };

  const profile = {
    full_name: name,
    last_name: lastName,
    account_type: type,
    business_name: businessName || null,
    phone: phone || null,
  };

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      emailRedirectTo: `${await origin()}/auth/callback`,
      // A base de dados copia estes dados para o perfil (trigger em 0005/0006).
      data: { ...profile, terms_version: TERMS_VERSION },
    },
  });
  if (error) return { error: traduzir(error.message), ...back };
  if (!data.session || !data.user) {
    return {
      message: "Conta criada! Abre o email de confirmação que te enviámos e depois volta aqui para entrar.",
      email,
    };
  }
  // Garantia extra: grava o perfil também a partir da app, já com a sessão nova.
  await supabase.from("profiles").upsert({ id: data.user.id, ...profile });
  redirect("/");
}

export async function requestReset(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const email = String(formData.get("email") ?? "").trim();
  if (!email) return { error: "Escreve o email da tua conta." };

  const supabase = await createClient();
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${await origin()}/auth/callback?next=/nova-palavra-passe`,
  });
  if (error && !/rate limit/i.test(error.message)) return { error: traduzir(error.message), email };
  if (error) return { error: "Pediste demasiados emails seguidos. Espera uns minutos e tenta outra vez.", email };
  // Mesma resposta exista ou não a conta, para não revelar que emails estão registados.
  return { message: "Se existir uma conta com este email, vais receber um link para escolher uma nova palavra-passe.", email };
}

export async function updatePassword(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const { supabase } = await requireUser();
  const password = String(formData.get("password") ?? "");
  const confirm = String(formData.get("confirm") ?? "");
  if (password.length < 8) return { error: "A palavra-passe deve ter pelo menos 8 caracteres." };
  if (password !== confirm) return { error: "As duas palavras-passe não são iguais." };

  const { error } = await supabase.auth.updateUser({ password });
  if (error) return { error: traduzir(error.message) };
  redirect("/");
}

function traduzir(msg: string) {
  if (/invalid login credentials/i.test(msg)) return "Email ou palavra-passe errados.";
  if (/email not confirmed/i.test(msg)) return "Ainda não confirmaste o email. Vê a tua caixa de correio.";
  if (/already registered/i.test(msg)) return "Já existe uma conta com este email. Usa \"Entrar\".";
  if (/signups not allowed/i.test(msg)) return "A criação de novas contas está desativada.";
  if (/should be different/i.test(msg)) return "A nova palavra-passe tem de ser diferente da antiga.";
  if (/weak|pwned|leaked/i.test(msg)) return "Essa palavra-passe é demasiado fraca ou conhecida. Escolhe outra.";
  if (/rate limit/i.test(msg)) return "Demasiadas tentativas seguidas. Espera uns minutos.";
  if (/error sending/i.test(msg)) return "Não foi possível enviar o email agora. Tenta daqui a uns minutos.";
  return msg;
}
