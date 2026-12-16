"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { requestReset, signIn, signUp, updatePassword } from "@/app/login/actions";
import { PasswordStrength } from "./password-strength";
import { ACCOUNT_TYPES } from "@/lib/account";

export function Feedback({ state }: { state: { error?: string; message?: string; ok?: string } | undefined }) {
  if (state?.error) return <p className="alert-error" role="alert">{state.error}</p>;
  const ok = state?.message ?? state?.ok;
  if (ok) return <p className="alert-ok" role="status">{ok}</p>;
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

/** Campo de palavra-passe com um olho para mostrar ou esconder o que se escreveu. */
export function PasswordInput(props: React.InputHTMLAttributes<HTMLInputElement>) {
  const [visible, setVisible] = useState(false);
  return (
    <span className="relative block">
      <input {...props} type={visible ? "text" : "password"} className="input w-full pr-12" />
      <button
        type="button"
        onClick={() => setVisible((v) => !v)}
        className="absolute inset-y-0 right-0 flex w-12 items-center justify-center text-zinc-500 hover:text-ink"
        aria-label={visible ? "Esconder palavra-passe" : "Mostrar palavra-passe"}
        aria-pressed={visible}
      >
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z" />
          <circle cx="12" cy="12" r="3" />
          {visible && <path d="M3 3l18 18" />}
        </svg>
      </button>
    </span>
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
        <PasswordInput name="password" autoComplete="current-password" required />
      </label>
      <Feedback state={state} />
      <button className="btn-primary w-full" disabled={pending}>
        {pending ? "A entrar…" : "Entrar"}
      </button>
    </form>
  );
}

export function NewPasswordFields({ label = "Palavra-passe" }: { label?: string }) {
  const [pw, setPw] = useState("");
  return (
    <>
      <label className="field">
        <span>{label}</span>
        <PasswordInput
          name="password"
          autoComplete="new-password"
          required
          minLength={8}
          value={pw}
          onChange={(e) => setPw(e.target.value)}
        />
      </label>
      <PasswordStrength password={pw} />
      <label className="field">
        <span>Repete a palavra-passe</span>
        <PasswordInput name="confirm" autoComplete="new-password" required minLength={8} />
      </label>
    </>
  );
}

/** Nome do negócio (micro negócio e empresa) e telefone (empresa), conforme o tipo de conta. */
export function BusinessFields({ type, businessName, phone }: { type: string; businessName?: string | null; phone?: string | null }) {
  if (type !== "micro" && type !== "empresa") return null;
  return (
    <>
      <label className="field">
        <span>
          {type === "empresa" ? "Nome da empresa" : "Nome do negócio"} <em className="font-normal text-zinc-500">(opcional)</em>
        </span>
        <input name="business_name" autoComplete="organization" maxLength={120} defaultValue={businessName ?? ""} className="input" />
      </label>
      {type === "empresa" && (
        <label className="field">
          <span>
            Telefone para contacto <em className="font-normal text-zinc-500">(opcional)</em>
          </span>
          <input name="phone" type="tel" autoComplete="tel" inputMode="tel" maxLength={20} defaultValue={phone ?? ""} className="input" />
        </label>
      )}
    </>
  );
}

export function NameFields({ name, lastName }: { name?: string | null; lastName?: string | null }) {
  return (
    <div className="grid grid-cols-2 gap-3">
      <label className="field">
        <span>Nome</span>
        <input name="full_name" autoComplete="given-name" required maxLength={100} defaultValue={name ?? ""} className="input" />
      </label>
      <label className="field">
        <span>Apelido</span>
        <input name="last_name" autoComplete="family-name" required maxLength={100} defaultValue={lastName ?? ""} className="input" />
      </label>
    </div>
  );
}

export function SignUpForm() {
  const [state, action, pending] = useActionState(signUp, undefined);
  const [type, setType] = useState(state?.type || "ocasional");
  if (state?.message) return <Feedback state={state} />;
  return (
    <form action={action} className="space-y-4">
      <NameFields name={state?.name} lastName={state?.lastName} />
      <EmailField defaultValue={state?.email} />
      <NewPasswordFields />
      <AccountTypeField value={type} onChange={setType} />
      <BusinessFields type={type} businessName={state?.businessName} phone={state?.phone} />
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

export function AccountTypeField({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <fieldset className="space-y-2">
      <legend className="mb-1 text-sm font-medium">Tipo de conta</legend>
      {ACCOUNT_TYPES.map((t) => (
        <label
          key={t.value}
          className="flex cursor-pointer items-start gap-3 rounded-lg p-3 ring-1 ring-black/10 has-[:checked]:ring-2 has-[:checked]:ring-ink dark:ring-white/15"
        >
          <input
            type="radio"
            name="account_type"
            value={t.value}
            checked={value === t.value}
            onChange={() => onChange(t.value)}
            className="mt-1 accent-ink"
          />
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
