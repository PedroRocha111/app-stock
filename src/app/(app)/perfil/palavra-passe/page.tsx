import type { Metadata } from "next";
import { ChangePasswordForm } from "@/components/profile-forms";

export const metadata: Metadata = { title: "Mudar palavra-passe" };

export default function ChangePasswordPage() {
  return (
    <div className="space-y-4 pt-2">
      <h1 className="text-2xl font-black tracking-tight">Mudar palavra-passe</h1>
      <section className="card p-4">
        <ChangePasswordForm />
      </section>
    </div>
  );
}
