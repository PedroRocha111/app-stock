"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { createClient, requireUser } from "@/lib/supabase/server";
import { TERMS_VERSION, isAccountType } from "@/lib/account";

export type AuthState = { error?: string; message?: string; email?: string; name?: string; type?: string } | undefined;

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
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  const confirm = String(formData.get("confirm") ?? "");
  const name = String(formData.get("full_name") ?? "").trim().replace(/\s+/g, " ");
  const type = String(formData.get("account_type") ?? "");
  const back = { email, name, type };
  if (!name) return { error: "Escreve o teu nome.", ...back };
  if (name.length > 100) return { error: "O nome é demasiado comprido.", ...back };
  if (!isAccountType(type)) return { error: "Escolhe o tipo de conta.", ...back };
  if (!email || !password) return { error: "Preenche o email e a palavra-passe.", ...back };
  if (password.length < 8) return { error: "A palavra-passe deve ter pelo menos 8 caracteres.", ...back };
  if (password !== confirm) return { error: "As duas palavras-passe não são iguais.", ...back };
  if (formData.get("terms") !== "on")
    return { error: "Para criar conta tens de aceitar os Termos de Utilização e a Política de Privacidade.", ...back };

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      emailRedirectTo: `${await origin()}/auth/callback`,
      // Vai para o perfil (tabela profiles) através de um trigger na base de dados.
      data: { full_name: name, account_type: type, terms_version: TERMS_VERSION },
    },
  });
  if (error) return { error: traduzir(error.message), ...back };
  if (!data.session) {
    return {
      message: "Conta criada! Abre o email de confirmação que te enviámos e depois volta aqui para entrar.",
      email,
    };
  }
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
