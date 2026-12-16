export type AccountType = "ocasional" | "micro" | "empresa";

export const ACCOUNT_TYPES: { value: AccountType; label: string; hint: string }[] = [
  { value: "ocasional", label: "Vendedor ocasional", hint: "Vendes umas coisas de vez em quando e queres saber quanto ganhas." },
  { value: "micro", label: "Micro negócio", hint: "Compras para revender com regularidade e precisas de controlo do stock e do lucro." },
  { value: "empresa", label: "Empresa · Premium", hint: "Consultoria e soluções feitas à medida para a tua empresa." },
];

export const ACCOUNT_LABELS: Record<AccountType, string> = Object.fromEntries(
  ACCOUNT_TYPES.map((t) => [t.value, t.label]),
) as Record<AccountType, string>;

export const isAccountType = (v: string): v is AccountType => ACCOUNT_TYPES.some((t) => t.value === v);

/** Muda sempre que os Termos ou a Política de Privacidade mudarem de forma importante. */
export const TERMS_VERSION = "2026-12";

export type Profile = {
  id: string;
  full_name: string | null;
  last_name: string | null;
  avatar_path: string | null;
  account_type: AccountType;
  business_name: string | null;
  phone: string | null;
  terms_version: string | null;
  terms_accepted_at: string | null;
};

export const PHONE_RE = /^\+?[0-9 ]{6,20}$/;

export function displayName(p: Pick<Profile, "full_name" | "last_name">) {
  return [p.full_name, p.last_name].filter(Boolean).join(" ");
}
