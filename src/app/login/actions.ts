"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export type AuthState = { error?: string; message?: string } | undefined;

export async function authenticate(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  const mode = formData.get("mode") === "signup" ? "signup" : "login";

  if (!email || !password) return { error: "Preenche o email e a palavra-passe." };

  const supabase = await createClient();

  if (mode === "signup") {
    if (password.length < 8) return { error: "A palavra-passe deve ter pelo menos 8 caracteres." };
    const h = await headers();
    const origin = h.get("origin") ?? `https://${h.get("host")}`;
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { emailRedirectTo: `${origin}/auth/callback` },
    });
    if (error) return { error: traduzir(error.message) };
    if (!data.session) {
      return { message: "Conta criada! Abre o email de confirmação que te enviámos e depois volta aqui para entrar." };
    }
    redirect("/");
  }

  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) return { error: traduzir(error.message) };
  redirect("/");
}

function traduzir(msg: string) {
  if (/invalid login credentials/i.test(msg)) return "Email ou palavra-passe errados.";
  if (/email not confirmed/i.test(msg)) return "Ainda não confirmaste o email. Vê a tua caixa de correio.";
  if (/already registered/i.test(msg)) return "Já existe uma conta com este email. Usa \"Entrar\".";
  if (/signups not allowed/i.test(msg)) return "A criação de novas contas está desativada.";
  return msg;
}
