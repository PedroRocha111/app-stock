import type { Metadata } from "next";
import Link from "next/link";
import { signOut } from "@/app/actions";
import { AvatarPicker, ProfileForm, DeleteAccount, ResetData } from "@/components/profile-forms";
import { LegalLinks } from "@/components/legal-links";
import { InstallApp } from "@/components/install-app";
import { displayName, type Profile } from "@/lib/account";
import { date } from "@/lib/format";
import { requireUser } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Perfil" };

function Row({ children, href }: { children: React.ReactNode; href?: string }) {
  const cls = "flex w-full items-center justify-between gap-3 p-4 text-left";
  if (href) return <Link href={href} className={cls}>{children}<span aria-hidden>›</span></Link>;
  return <div className={cls}>{children}</div>;
}

export default async function ProfilePage() {
  const { supabase, userId, email } = await requireUser();
  const { data, error } = await supabase.from("profiles").select("*").eq("id", userId).maybeSingle();
  const needsSql = error?.code === "42P01" || error?.code === "PGRST205" || error?.code === "42703" || (data && !("last_name" in data));
  const profile: Profile = {
    id: userId,
    full_name: null,
    last_name: null,
    avatar_path: null,
    account_type: "ocasional",
    business_name: null,
    phone: null,
    terms_version: null,
    terms_accepted_at: null,
    ...(data ?? {}),
  };
  const name = displayName(profile);
  const initials =
    [profile.full_name, profile.last_name].map((n) => n?.trim().charAt(0) ?? "").join("").toUpperCase() ||
    (email.charAt(0) || "?").toUpperCase();
  const avatarUrl = profile.avatar_path
    ? (await supabase.storage.from("fotos").createSignedUrl(profile.avatar_path, 3600)).data?.signedUrl ?? null
    : null;

  return (
    <div className="space-y-6 pt-2">
      <div className="flex flex-col items-center text-center">
        <AvatarPicker url={avatarUrl} initials={initials} hasPhoto={Boolean(profile.avatar_path)} />
        <h1 className="mt-3 text-2xl font-black tracking-tight">{name || "Completa o teu perfil"}</h1>
        {profile.business_name && <p className="text-sm text-zinc-500">{profile.business_name}</p>}
      </div>

      {needsSql && (
        <p className="alert-error">
          Falta atualizar a base de dados: corre os ficheiros <strong>0005_perfil.sql</strong> e{" "}
          <strong>0006_perfil_v2.sql</strong> no SQL Editor do Supabase. Até lá, o perfil não fica gravado.
        </p>
      )}

      <section className="card p-4">
        <h2 className="mb-3 font-bold">Os teus dados</h2>
        <ProfileForm profile={profile} />
      </section>

      {profile.account_type === "empresa" && (
        <section className="card p-4">
          <h2 className="font-bold">Plano Empresa · Premium</h2>
          <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
            Consultoria e soluções feitas à medida do teu negócio. Vamos contactar-te pelo email da conta (ou pelo
            telefone, se o indicares) para combinar o que precisas.
          </p>
        </section>
      )}

      <section>
        <h2 className="mb-2 px-1 text-sm font-semibold text-zinc-500 uppercase">Conta</h2>
        <div className="card divide-y divide-black/5 dark:divide-white/10">
          <Row>
            <span className="text-zinc-500">Email</span>
            <span className="min-w-0 truncate font-medium">{email}</span>
          </Row>
          <Row href="/perfil/palavra-passe">Mudar palavra-passe</Row>
          <a href="/exportar" className="flex items-center justify-between p-4">
            Descarregar os meus dados (Excel) <span aria-hidden>›</span>
          </a>
          <form action={signOut}>
            <button className="flex w-full items-center justify-between p-4 text-left">
              Terminar sessão <span aria-hidden>›</span>
            </button>
          </form>
        </div>
      </section>

      <InstallApp />

      {profile.terms_accepted_at && (
        <p className="text-xs text-zinc-500">
          Aceitaste os Termos e a Política de Privacidade (versão {profile.terms_version}) em {date(profile.terms_accepted_at)}.
        </p>
      )}

      <ResetData />
      <DeleteAccount />
      <LegalLinks />
    </div>
  );
}
