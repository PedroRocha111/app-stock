"use client";

import { startTransition, useActionState, useRef, useState } from "react";
import {
  changePassword,
  deleteAccount,
  resetData,
  removeAvatar,
  sendPasswordEmail,
  updateProfile,
  uploadAvatar,
} from "@/app/(app)/perfil/actions";
import { AccountTypeField, BusinessFields, Feedback, NameFields, NewPasswordFields, PasswordInput } from "@/components/auth/forms";
import { shrink } from "@/components/catalog/entity-header";
import type { Profile } from "@/lib/account";

/** Foto de perfil redonda; tocar nela abre a galeria/câmara para mudar. */
export function AvatarPicker({ url, initials, hasPhoto }: { url: string | null; initials: string; hasPhoto: boolean }) {
  const [state, action, uploading] = useActionState(uploadAvatar, undefined);
  const [busy, setBusy] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const working = busy || uploading;

  async function onPick(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setBusy(true);
    const small = await shrink(file);
    const fd = new FormData();
    fd.set("photo", small);
    setBusy(false);
    startTransition(() => action(fd));
  }

  return (
    <div className="flex flex-col items-center gap-2">
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        className="group relative h-24 w-24 overflow-hidden rounded-full bg-ink text-3xl font-black text-paper ring-4 ring-background"
        aria-label="Mudar foto de perfil"
        disabled={working}
      >
        {url ? (
          // eslint-disable-next-line @next/next/no-img-element -- link assinado e temporário do Supabase
          <img src={url} alt="" className="h-full w-full object-cover" />
        ) : (
          <span className="flex h-full w-full items-center justify-center">{initials}</span>
        )}
        <span className="absolute inset-x-0 bottom-0 bg-black/55 py-1 text-[10px] font-semibold tracking-wide text-white uppercase">
          {working ? "A enviar…" : "Mudar"}
        </span>
      </button>
      <input ref={inputRef} type="file" accept="image/*" className="hidden" onChange={onPick} />
      {hasPhoto && !working && (
        <form action={removeAvatar}>
          <button className="text-xs text-zinc-500 underline">Remover foto</button>
        </form>
      )}
      {state?.error && <Feedback state={state} />}
    </div>
  );
}

export function ProfileForm({ profile }: { profile: Profile }) {
  const [state, action, pending] = useActionState(updateProfile, undefined);
  const [type, setType] = useState<string>(profile.account_type);
  return (
    <form action={action} className="space-y-4">
      <NameFields name={profile.full_name} lastName={profile.last_name} />
      <AccountTypeField value={type} onChange={setType} />
      <BusinessFields type={type} businessName={profile.business_name} phone={profile.phone} />
      <Feedback state={state} />
      <button className="btn-primary w-full" disabled={pending}>{pending ? "A guardar…" : "Guardar"}</button>
    </form>
  );
}

export function ChangePasswordForm() {
  const [state, action, pending] = useActionState(changePassword, undefined);
  const [mail, mailAction, sending] = useActionState(sendPasswordEmail, undefined);
  return (
    <div className="space-y-5">
      <form action={action} className="space-y-4">
        <label className="field">
          <span>Palavra-passe atual</span>
          <PasswordInput name="current" autoComplete="current-password" required />
        </label>
        <NewPasswordFields label="Nova palavra-passe" />
        <Feedback state={state} />
        <button className="btn-primary w-full" disabled={pending}>{pending ? "A guardar…" : "Mudar palavra-passe"}</button>
      </form>
      <form action={mailAction} className="space-y-3 border-t border-black/5 pt-4 text-sm dark:border-white/10">
        <p className="text-zinc-600 dark:text-zinc-400">Não te lembras da palavra-passe atual? Enviamos um link para o email da conta.</p>
        <Feedback state={mail} />
        <button className="btn w-full ring-1 ring-black/15 dark:ring-white/20" disabled={sending}>
          {sending ? "A enviar…" : "Enviar link por email"}
        </button>
      </form>
    </div>
  );
}

export function ResetData() {
  const [state, action, pending] = useActionState(resetData, undefined);
  return (
    <details id="comecar-do-zero" className="card scroll-mt-20 p-4">
      <summary className="cursor-pointer font-semibold">Começar do zero (apagar dados de teste)</summary>
      <form action={action} className="mt-3 space-y-3">
        <p className="text-sm text-zinc-600 dark:text-zinc-400">
          Apaga todos os artigos, vendas, marcas, modelos, variantes, categorias e fotos, de uma vez. A tua conta fica. Ideal para
          tirar os artigos de teste antes de começares com os reais. Não dá para desfazer.
        </p>
        <label className="field">
          <span>Escreve APAGAR para confirmar</span>
          <input name="confirm" autoComplete="off" required className="input" />
        </label>
        <Feedback state={state} />
        <button className="btn w-full bg-rose-600 text-white" disabled={pending}>
          {pending ? "A apagar…" : "Apagar todos os artigos e o catálogo"}
        </button>
      </form>
    </details>
  );
}

export function DeleteAccount() {
  const [state, action, pending] = useActionState(deleteAccount, undefined);
  return (
    <details className="card p-4">
      <summary className="cursor-pointer font-semibold text-rose-600">Apagar conta</summary>
      <form action={action} className="mt-3 space-y-3">
        <p className="text-sm text-zinc-600 dark:text-zinc-400">
          Apaga para sempre a tua conta, todo o stock, vendas e fotos. Não dá para desfazer. Se quiseres guardar uma
          cópia, descarrega primeiro os teus dados.
        </p>
        <label className="field">
          <span>Palavra-passe</span>
          <PasswordInput name="password" autoComplete="current-password" required />
        </label>
        <label className="field">
          <span>Escreve APAGAR para confirmar</span>
          <input name="confirm" autoComplete="off" required className="input" />
        </label>
        <Feedback state={state} />
        <button className="btn w-full bg-rose-600 text-white" disabled={pending}>
          {pending ? "A apagar…" : "Apagar a minha conta"}
        </button>
      </form>
    </details>
  );
}
