import type { ReactNode } from "react";

/** Moldura comum aos ecrãs de entrada, com título e cor próprios em cada um. */
export function AuthShell({
  title,
  subtitle,
  accent,
  icon,
  children,
  footer,
}: {
  title: string;
  subtitle: string;
  accent: "emerald" | "sky" | "amber";
  icon: string;
  children: ReactNode;
  footer?: ReactNode;
}) {
  const band = {
    emerald: "from-emerald-600 to-emerald-500",
    sky: "from-sky-700 to-sky-500",
    amber: "from-amber-600 to-amber-500",
  }[accent];

  return (
    <main className="flex min-h-dvh flex-col">
      <div className={`bg-gradient-to-br ${band} px-6 pt-[max(env(safe-area-inset-top),2.5rem)] pb-16 text-white`}>
        <div className="mx-auto w-full max-w-sm">
          <p className="text-sm font-medium tracking-wide uppercase opacity-80">App Stock</p>
          <div className="mt-6 flex items-center gap-3">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/20 text-2xl" aria-hidden>
              {icon}
            </span>
            <h1 className="text-3xl font-bold">{title}</h1>
          </div>
          <p className="mt-2 opacity-90">{subtitle}</p>
        </div>
      </div>
      <div className="mx-auto -mt-10 w-full max-w-sm flex-1 px-4 pb-10">
        <div className="card space-y-4 p-5">{children}</div>
        {footer && <div className="mt-6 text-center text-sm">{footer}</div>}
      </div>
    </main>
  );
}
