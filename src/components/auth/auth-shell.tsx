import type { ReactNode } from "react";
import { LogoMark, Wordmark } from "@/components/logo";
import { LegalLinks } from "@/components/legal-links";

/**
 * Moldura comum aos ecrãs de entrada. Cada ecrã tem um visual próprio, todos a preto e branco:
 * - dark: fundo preto (Entrar)
 * - light: fundo branco com moldura grossa (Criar conta)
 * - stripes: riscas diagonais, estilo oficina (Recuperar acesso)
 */
export function AuthShell({
  title,
  subtitle,
  variant,
  icon,
  children,
  footer,
}: {
  title: string;
  subtitle: string;
  variant: "dark" | "light" | "stripes";
  icon: string;
  children: ReactNode;
  footer?: ReactNode;
}) {
  const band = {
    dark: "bg-[#0a0a0a] text-white",
    light: "bg-white text-[#0a0a0a] border-b-8 border-[#0a0a0a]",
    stripes:
      "bg-[repeating-linear-gradient(135deg,#0a0a0a_0_14px,#2a2a2a_14px_28px)] text-white",
  }[variant];

  return (
    <main className="flex min-h-dvh flex-col">
      <div className={`relative overflow-hidden px-6 pt-[max(env(safe-area-inset-top),2rem)] pb-16 ${band}`}>
        {variant !== "stripes" && <div className="bg-circuit pointer-events-none absolute inset-0 opacity-[0.07]" aria-hidden />}
        <div className="relative mx-auto w-full max-w-sm">
          <div className="flex items-center gap-2">
            <LogoMark className="h-10 w-10" title="" />
            <Wordmark className="text-lg" />
          </div>
          <div className="mt-8 flex items-center gap-3">
            <span
              className={`flex h-12 w-12 items-center justify-center rounded-lg text-2xl ${
                variant === "light" ? "bg-[#0a0a0a] text-white" : "bg-white text-[#0a0a0a]"
              }`}
              aria-hidden
            >
              {icon}
            </span>
            <h1 className="text-3xl font-black tracking-tight uppercase">{title}</h1>
          </div>
          <p className="mt-2 opacity-80">{subtitle}</p>
        </div>
      </div>
      <div className="relative z-10 mx-auto -mt-10 w-full max-w-sm flex-1 px-4 pb-10">
        <div className="card space-y-4 p-5 shadow-lg">{children}</div>
        {footer && <div className="mt-6 text-center text-sm">{footer}</div>}
        <LegalLinks className="mt-8" />
      </div>
    </main>
  );
}
