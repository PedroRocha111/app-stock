"use client";

import { useActionState, useState } from "react";
import { deleteAccount, updateProfile } from "@/app/(app)/perfil/actions";
import { AccountTypeField } from "@/components/auth/forms";
import type { Profile } from "@/lib/account";

function Feedback({ state }: { state: { error?: string; ok?: string } | undefined }) {
  if (state?.error) return <p className="alert-error" role="alert">{state.error}</p>;
  if (state?.ok) return <p className="alert-ok" role="status">{state.ok}</p>;
  return null;
}

export function ProfileForm({ profile }: { profile: Profile }) {
  const [state, action, pending] = useActionState(updateProfile, undefined);
  const [type, setType] = useState<string>(profile.account_type);
  return (
    <form action={action} className="space-y-4" onChange={(e) => {
      const t = e.target as unknown as HTMLInputElement;
      if (t.name === "account_type") setType(t.value);
    }}>
      <label className="field">
        <span>Nome</span>
        <input name="full_name" autoComplete="name" required maxLength={100} defaultValue={profile.full_name ?? ""} className="input" />
      </label>
      <AccountTypeField defaultValue={profile.account_type} />
      {(type === "micro" || type === "empresa") && (
        <label className="field">
          <span>Nome do negócio <em className="font-normal text-zinc-500">(opcional)</em></span>
          <input name="business_name" maxLength={120} defaultValue={profile.business_name ?? ""} className="input" />
        </label>
      )}
      {type === "empresa" && (
        <label className="field">
          <span>Telefone para contacto <em className="font-normal text-zinc-500">(opcional)</em></span>
          <input name="phone" type="tel" autoComplete="tel" inputMode="tel" maxLength={20} defaultValue={profile.phone ?? ""} className="input" />
        </label>
      )}
      <Feedback state={state} />
      <button className="btn-primary w-full" disabled={pending}>{pending ? "A guardar…" : "Guardar"}</button>
    </form>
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
