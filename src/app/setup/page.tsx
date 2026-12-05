import { redirect } from "next/navigation";
import { isSupabaseConfigured } from "@/lib/supabase/env";

export default function SetupPage() {
  if (isSupabaseConfigured) redirect("/");
  return (
    <main className="mx-auto max-w-md space-y-4 px-6 py-12">
      <h1 className="text-2xl font-bold">Falta ligar o Supabase</h1>
      <p>
        A app está a funcionar, mas ainda não sabe onde guardar os dados. Adiciona as variáveis
        <code className="mx-1 rounded bg-zinc-100 px-1 dark:bg-zinc-800">NEXT_PUBLIC_SUPABASE_URL</code>e
        <code className="mx-1 rounded bg-zinc-100 px-1 dark:bg-zinc-800">NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY</code>
        (no ficheiro <code>.env.local</code> ou nas definições do projeto na Vercel) e volta a publicar.
      </p>
      <p className="text-sm text-zinc-500">Os passos completos estão no ficheiro SETUP.md do repositório.</p>
    </main>
  );
}
