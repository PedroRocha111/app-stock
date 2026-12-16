/* eslint-disable @next/next/no-img-element -- fotos privadas com links temporários do Supabase */
export function Photo({ url, name, size = "md" }: { url?: string | null; name: string; size?: "md" | "lg" }) {
  const cls = size === "lg" ? "h-24 w-24 rounded-2xl text-3xl" : "h-full w-full rounded-xl text-2xl group-data-[compact=true]:rounded-lg group-data-[compact=true]:text-base";
  if (url) return <img src={url} alt={name} className={`${cls} object-cover`} loading="lazy" />;
  const initials = name
    .split(" ")
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join("");
  return (
    <div className={`${cls} flex items-center justify-center bg-zinc-200 font-bold text-zinc-500 dark:bg-zinc-800`} aria-hidden>
      {initials}
    </div>
  );
}
