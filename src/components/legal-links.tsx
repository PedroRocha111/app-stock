import Link from "next/link";

export function LegalLinks({ className = "" }: { className?: string }) {
  return (
    <nav className={`flex justify-center gap-4 text-xs text-zinc-500 ${className}`} aria-label="Informação legal">
      <Link href="/privacidade" className="hover:underline">Privacidade</Link>
      <Link href="/termos" className="hover:underline">Termos</Link>
      <Link href="/cookies" className="hover:underline">Cookies</Link>
    </nav>
  );
}
