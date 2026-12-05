/** Aceita o URL com lixo no fim (ex: "/rest/v1/" ou "/") e fica só com https://xxxx.supabase.co */
function normalizeUrl(raw: string | undefined) {
  const value = (raw ?? "").trim().replace(/^["']|["']$/g, "");
  if (!value) return "";
  try {
    return new URL(value).origin;
  } catch {
    return value;
  }
}

export const SUPABASE_URL = normalizeUrl(process.env.NEXT_PUBLIC_SUPABASE_URL);
export const SUPABASE_KEY = (
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ??
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ??
  ""
)
  .trim()
  .replace(/^["']|["']$/g, "");

export const isSupabaseConfigured = Boolean(SUPABASE_URL && SUPABASE_KEY);
