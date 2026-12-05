import Link from "next/link";
import { LogoMark, Wordmark } from "@/components/logo";
import { LegalLinks } from "@/components/legal-links";

export default function LegalLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-2xl flex-col px-5">
      <header className="flex items-center py-5">
        <Link href="/" className="flex items-center gap-2 text-lg" aria-label="Stock Builder: início">
          <LogoMark className="h-9 w-9" title="" />
          <Wordmark />
        </Link>
      </header>
      <article className="legal flex-1 pb-10">{children}</article>
      <LegalLinks className="pb-8" />
    </div>
  );
}
