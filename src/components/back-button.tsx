"use client";

import { usePathname, useRouter } from "next/navigation";

const TABS = new Set(["/", "/vendas", "/financas", "/catalogo"]);

/** Para onde ir quando não há página anterior (ex: app aberta diretamente num link). */
function parentOf(path: string) {
  if (/^\/items\/[^/]+\/(edit|sell)$/.test(path)) return path.replace(/\/(edit|sell)$/, "");
  if (path.startsWith("/catalogo/")) return "/catalogo";
  if (path.startsWith("/perfil/")) return "/perfil";
  return "/";
}

export function BackButton() {
  const pathname = usePathname();
  const router = useRouter();
  if (TABS.has(pathname)) return null;

  return (
    <button
      type="button"
      onClick={() => (window.history.length > 1 ? router.back() : router.push(parentOf(pathname)))}
      className="-ml-2 flex h-9 w-9 items-center justify-center rounded-full hover:bg-black/5 dark:hover:bg-white/10"
      aria-label="Voltar"
    >
      <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        <path d="M15 18l-6-6 6-6" />
      </svg>
    </button>
  );
}
