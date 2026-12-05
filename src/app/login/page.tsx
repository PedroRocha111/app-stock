import type { Metadata } from "next";
import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "Entrar" };

export default function LoginPage() {
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-sm flex-col justify-center px-6 py-10">
      <div className="mb-8 text-center">
        <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-600 text-2xl font-bold text-white">
          S
        </div>
        <h1 className="text-2xl font-bold">App Stock</h1>
        <p className="text-sm text-zinc-500">O teu stock e os teus lucros, num só sítio.</p>
      </div>
      <LoginForm />
    </main>
  );
}
