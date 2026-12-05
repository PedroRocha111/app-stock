"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { requestReset, signIn, signUp, updatePassword } from "@/app/login/actions";
import { PasswordStrength } from "./password-strength";
import { ACCOUNT_TYPES } from "@/lib/account";

function Feedback({ state }: { state: { error?: string; message?: string } | undefined }) {
  if (state?.error) return <p className="alert-error" role="alert">{state.error}</p>;
  if (state?.message) return <p className="alert-ok" role="status">{state.message}</p>;
  return null;
}

function EmailField({ defaultValue }: { defaultValue?: string }) {
  return (
    <label className="field">
      <span>Email</span>
      <input name="email" type="email" autoComplete="email" required defaultValue={defaultValue} className="input" />
    </label>
  );
}

export function SignInForm() {
  const [state, action, pending] = useActionState(signIn, undefined);
  return (
    <form action={action} className="space-y-4">
      <EmailField defaultValue={state?.email} />
      <label className="field">
        <span className="flex items-center justify-between">
          Palavra-passe
          <Link href="/recuperar" className="font-normal underline">
            Esqueci-me
          </Link>
        </span>
        <input name="password" type="password" autoComplete="current-password" required className="input" />
      </label>
      <Feedback state={state} />
      <button className="btn-primary w-full" disabled={pending}>
        {pending ? "A entrar…" : "Entrar"}
      </button>
    </form>
  );
}

function NewPasswordFields() {
  const [pw, setPw] = useState("");
  return (
    <>
      <label className="field">
        <span>Palavra-passe</span>
        <input
          name="password"
          type="password"
          autoComplete="new-password"
          required
          minLength={8}
          value={pw}
          onChange={(e) => setPw(e.target.value)}
          className="input"
        />
      </label>
      <PasswordStrength password={pw} />
      <label className="field">
        <span>Repete a palavra-passe</span>
        <input name="confirm" type="password" autoComplete="new-password" required minLength={8} className="input" />
      </label>
    </>
  );
}

export function SignUpForm() {
  const [state, action, pending] = useActionState(signUp, undefined);
  if (state?.message) return <Feedback state={state} />;
  return (
    <form action={action} className="space-y-4">
      <label className="field">
        <span>Nome</span>
        <input name="full_name" autoComplete="name" required maxLength={100} defaultValue={state?.name} className="input" />
      </label>
      <EmailField defaultValue={state?.email} />
      <NewPasswordFields />
      <AccountTypeField defaultValue={state?.type || "ocasional"} />
      <label className="flex items-start gap-3 text-sm">
        <input type="checkbox" name="terms" required className="mt-1 h-4 w-4 accent-ink" />
        <span>
          Li e aceito os{" "}
          <Link href="/termos" target="_blank" className="font-semibold underline">Termos de Utilização</Link> e a{" "}
          <Link href="/privacidade" target="_blank" className="font-semibold underline">Política de Privacidade</Link>.
        </span>
      </label>
      <Feedback state={state} />
      <button className="btn w-full border-2 border-ink bg-paper text-ink hover:bg-ink hover:text-paper" disabled={pending}>
        {pending ? "A criar…" : "Criar conta"}
      </button>
    </form>
  );
}

export function AccountTypeField({ defaultValue }: { defaultValue: string }) {
  return (
    <fieldset className="space-y-2">
      <legend className="mb-1 text-sm font-medium">Tipo de conta</legend>
      {ACCOUNT_TYPES.map((t) => (
        <label
          key={t.value}
          className="flex cursor-pointer items-start gap-3 rounded-lg p-3 ring-1 ring-black/10 has-[:checked]:ring-2 has-[:checked]:ring-ink dark:ring-white/15"
        >
          <input type="radio" name="account_type" value={t.value} defaultChecked={defaultValue === t.value} className="mt-1 accent-ink" />
          <span className="flex flex-col">
            <span className="font-semibold">{t.label}</span>
            <span className="text-xs text-zinc-500">{t.hint}</span>
          </span>
        </label>
      ))}
    </fieldset>
  );
}

export function ResetRequestForm() {
  const [state, action, pending] = useActionState(requestReset, undefined);
  return (
    <form action={action} className="space-y-4">
      <EmailField defaultValue={state?.email} />
      <Feedback state={state} />
      <button className="btn-primary w-full" disabled={pending}>
        {pending ? "A enviar…" : "Enviar link"}
      </button>
    </form>
  );
}

export function NewPasswordForm() {
  const [state, action, pending] = useActionState(updatePassword, undefined);
  return (
    <form action={action} className="space-y-4">
      <NewPasswordFields />
      <Feedback state={state} />
      <button className="btn-primary w-full" disabled={pending}>
        {pending ? "A guardar…" : "Guardar nova palavra-passe"}
      </button>
    </form>
  );
}
