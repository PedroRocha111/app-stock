"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { requestReset, signIn, signUp, updatePassword } from "@/app/login/actions";
import { PasswordStrength } from "./password-strength";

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
          <Link href="/recuperar" className="font-normal text-emerald-700 underline dark:text-emerald-400">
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
      <EmailField defaultValue={state?.email} />
      <NewPasswordFields />
      <Feedback state={state} />
      <button className="btn w-full bg-sky-700 text-white hover:bg-sky-800" disabled={pending}>
        {pending ? "A criar…" : "Criar conta"}
      </button>
    </form>
  );
}

export function ResetRequestForm() {
  const [state, action, pending] = useActionState(requestReset, undefined);
  return (
    <form action={action} className="space-y-4">
      <EmailField defaultValue={state?.email} />
      <Feedback state={state} />
      <button className="btn w-full bg-amber-600 text-white hover:bg-amber-700" disabled={pending}>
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
      <button className="btn w-full bg-amber-600 text-white hover:bg-amber-700" disabled={pending}>
        {pending ? "A guardar…" : "Guardar nova palavra-passe"}
      </button>
    </form>
  );
}
