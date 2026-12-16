import Link from "next/link";
import { Suspense } from "react";
import { LogoMark, Wordmark } from "@/components/logo";
import { NavLinks } from "@/components/nav-links";
import { InstallListener } from "@/components/install-listener";
import { BackButton } from "@/components/back-button";

export default function AppLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-2xl flex-col">
      <header className="sticky top-0 z-10 flex items-center justify-between bg-background/90 px-4 pt-[max(env(safe-area-inset-top),0.75rem)] pb-3 backdrop-blur">
        <div className="flex items-center gap-1">
          <BackButton />
          <Link href="/" className="flex items-center gap-2 text-lg" aria-label="Stock Builder: início">
            <LogoMark className="h-9 w-9" title="" />
            <Wordmark />
          </Link>
        </div>
        <Link
          href="/perfil"
          className="flex h-9 w-9 items-center justify-center rounded-full ring-1 ring-black/10 dark:ring-white/15"
          aria-label="Perfil"
        >
          <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" aria-hidden>
            <circle cx="12" cy="8" r="4" />
            <path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6" />
          </svg>
        </Link>
      </header>
      <main className="flex-1 px-4 pb-28">{children}</main>
      <InstallListener />
      <Suspense>
        <NavLinks />
      </Suspense>
    </div>
  );
}
