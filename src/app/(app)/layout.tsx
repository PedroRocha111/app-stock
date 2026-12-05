import Link from "next/link";
import { Suspense } from "react";
import { signOut } from "@/app/actions";
import { LogoMark, Wordmark } from "@/components/logo";
import { NavLinks } from "@/components/nav-links";

export default function AppLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-2xl flex-col">
      <header className="sticky top-0 z-10 flex items-center justify-between bg-background/90 px-4 pt-[max(env(safe-area-inset-top),0.75rem)] pb-3 backdrop-blur">
        <Link href="/" className="flex items-center gap-2 text-lg" aria-label="Stock Builder: início">
          <LogoMark className="h-9 w-9" title="" />
          <Wordmark />
        </Link>
        <form action={signOut}>
          <button className="text-sm text-zinc-500 hover:underline">Sair</button>
        </form>
      </header>
      <main className="flex-1 px-4 pb-28">{children}</main>
      <Suspense>
        <NavLinks />
      </Suspense>
    </div>
  );
}
