import type { Metadata } from "next";
import Link from "next/link";
import { AuthShell } from "@/components/auth/auth-shell";
import { ResetRequestForm } from "@/components/auth/forms";

export const metadata: Metadata = { title: "Recuperar palavra-passe" };

export default function ResetPage() {
  return (
    <AuthShell
      title="Recuperar acesso"
      subtitle="Escreve o email da tua conta e enviamos-te um link para escolheres uma nova palavra-passe."
      variant="stripes"
      icon="@"
      footer={
        <Link href="/login" className="font-semibold underline">
          ← Voltar a entrar
        </Link>
      }
    >
      <ResetRequestForm />
    </AuthShell>
  );
}
