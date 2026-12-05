import type { Metadata } from "next";
import Link from "next/link";
import { AuthShell } from "@/components/auth/auth-shell";
import { SignUpForm } from "@/components/auth/forms";

export const metadata: Metadata = { title: "Criar conta" };

export default function SignUpPage() {
  return (
    <AuthShell
      title="Criar conta"
      subtitle="Começa a registar o teu stock e a ver quanto lucras em cada artigo."
      accent="sky"
      icon="✨"
      footer={
        <>
          Já tens conta?{" "}
          <Link href="/login" className="font-semibold text-emerald-700 underline dark:text-emerald-400">
            Entrar
          </Link>
        </>
      }
    >
      <SignUpForm />
    </AuthShell>
  );
}
