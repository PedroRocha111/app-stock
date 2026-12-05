import type { Metadata } from "next";
import Link from "next/link";
import { AuthShell } from "@/components/auth/auth-shell";
import { SignInForm } from "@/components/auth/forms";

export const metadata: Metadata = { title: "Entrar" };

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  const { erro, conta } = await searchParams;
  return (
    <AuthShell
      title="Entrar"
      subtitle="Bem-vindo de volta. O teu stock está à tua espera."
      variant="dark"
      icon="→"
      footer={
        <>
          Ainda não tens conta?{" "}
          <Link href="/criar-conta" className="font-semibold underline">
            Criar conta
          </Link>
        </>
      }
    >
      {erro === "link" && (
        <p className="alert-error">O link do email já expirou ou já foi usado. Pede um novo, se precisares.</p>
      )}
      {conta === "apagada" && <p className="alert-ok">A tua conta e todos os dados foram apagados.</p>}
      <SignInForm />
    </AuthShell>
  );
}
