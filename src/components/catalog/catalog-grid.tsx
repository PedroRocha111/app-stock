import { cookies } from "next/headers";
import { DensityToggle } from "./density-toggle";

export const DENSITY_COOKIE = "catalogo_vista";

/** Grelha do catálogo. Na vista compacta cabem 4 por linha (só foto e nome). */
export async function CatalogGrid({ children }: { children: React.ReactNode }) {
  const compact = (await cookies()).get(DENSITY_COOKIE)?.value === "compacta";
  return (
    <div className="space-y-2">
      <div className="flex justify-end">
        <DensityToggle compact={compact} />
      </div>
      <div
        data-compact={compact}
        className={`group grid ${compact ? "grid-cols-4 gap-2 sm:grid-cols-6" : "grid-cols-2 gap-3 sm:grid-cols-3"}`}
      >
        {children}
      </div>
    </div>
  );
}
