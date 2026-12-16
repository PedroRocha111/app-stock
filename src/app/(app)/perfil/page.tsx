import type { Metadata } from "next";
import Link from "next/link";
import { signOut } from "@/app/actions";
import { ProfileForm, DeleteAccount } from "@/components/profile-forms";
import { LegalLinks } from "@/components/legal-links";
import { InstallApp } from "@/components/install-app";
import type { Profile } from "@/lib/account";
import { ACCOUNT_LABELS } from "@/lib/account";
import { date } from "@/lib/format";
import { requireUser } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Perfil" };

export default async function ProfilePage() {
  const { supabase, userId, email } = await requireUser();
  const { data } = await supabase.from("profiles").select("*").eq("id", userId).maybeSingle();
  const profile: Profile = data ?? {
    id: userId,
    full_name: null,
    account_type: "ocasional",
    business_name: null,
    phone: null,
    terms_version: null,
    terms_accepted_at: null,
  };
  const initial = (profile.full_name || email || "?").trim().charAt(0).toUpperCase();

  return (
    <div className="space-y-6 pt-2">
      <div className="flex items-center gap-4">
        <span className="flex h-16 w-16 items-center justify-center rounded-full bg-ink text-2xl font-black text-paper" aria-hidden>
          {initial}
        </span>
        <div className="min-w-0">
          <h1 className="truncate text-2xl font-black tracking-tight">{profile.full_name || "O teu perfil"}</h1>
          <p className="truncate text-sm text-zinc-500">{email}</p>
          <span className="mt-1 inline-block rounded-full bg-ink px-2 py-0.5 text-xs font-semibold text-paper">
            {ACCOUNT_LABELS[profile.account_type]}
          </span>
        </div>
      </div>

      {profile.account_type === "empresa" && (
        <section className="card p-4">
          <h2 className="font-bold">Plano Empresa · Premium</h2>
          <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
            Consultoria e soluções feitas à medida do teu negócio. Vamos contactar-te pelo email da conta (ou pelo
            telefone, se o indicares) para combinar o que precisas.
          </p>
        </section>
      )}

      <section className="card p-4">
        <h2 className="mb-3 font-bold">Os teus dados</h2>
        <ProfileForm profile={profile} />
      </section>

      <InstallApp />

      <section className="card divide-y divide-black/5 dark:divide-white/10">
        <Link href="/nova-palavra-passe" className="flex items-center justify-between p-4">
          Mudar palavra-passe <span aria-hidden>›</span>
        </Link>
        <a href="/exportar" className="flex items-center justify-between p-4">
          Descarregar os meus dados (Excel) <span aria-hidden>›</span>
        </a>
        <form action={signOut}>
          <button className="flex w-full items-center justify-between p-4 text-left">
            Terminar sessão <span aria-hidden>›</span>
          </button>
        </form>
      </section>

      {profile.terms_accepted_at && (
        <p className="text-xs text-zinc-500">
          Aceitaste os Termos e a Política de Privacidade (versão {profile.terms_version}) em {date(profile.terms_accepted_at)}.
        </p>
      )}

      <DeleteAccount />
      <LegalLinks />
    </div>
  );
}
