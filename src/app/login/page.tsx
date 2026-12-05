import type { Metadata } from "next";
import Link from "next/link";
import { AuthShell } from "@/components/auth/auth-shell";
import { SignInForm } from "@/components/auth/forms";

export const metadata: Metadata = { title: "Entrar" };

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  const { erro } = await searchParams;
  return (
    <AuthShell
      title="Entrar"
      subtitle="Bem-vindo de volta. O teu stock está à tua espera."
      accent="emerald"
      icon="🔑"
      footer={
        <>
          Ainda não tens conta?{" "}
          <Link href="/criar-conta" className="font-semibold text-sky-700 underline dark:text-sky-400">
            Criar conta
          </Link>
        </>
      }
    >
      {erro === "link" && (
        <p className="alert-error">O link do email já expirou ou já foi usado. Pede um novo, se precisares.</p>
      )}
      <SignInForm />
    </AuthShell>
  );
}
