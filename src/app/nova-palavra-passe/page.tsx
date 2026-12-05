import type { Metadata } from "next";
import { AuthShell } from "@/components/auth/auth-shell";
import { NewPasswordForm } from "@/components/auth/forms";
import { requireUser } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Nova palavra-passe" };

export default async function NewPasswordPage() {
  const { email } = await requireUser();
  return (
    <AuthShell
      title="Nova palavra-passe"
      subtitle={email ? `Escolhe a nova palavra-passe para ${email}.` : "Escolhe a tua nova palavra-passe."}
      variant="stripes"
      icon="*"
    >
      <NewPasswordForm />
    </AuthShell>
  );
}
