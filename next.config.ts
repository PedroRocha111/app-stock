import type { NextConfig } from "next";

const isDev = process.env.NODE_ENV === "development";
const isPreview = process.env.VERCEL_ENV === "preview";

function origin(raw: string | undefined) {
  try {
    return new URL(String(raw ?? "").trim().replace(/^["']|["']$/g, "")).origin;
  } catch {
    return "";
  }
}

// O único serviço externo com que a app fala é o Supabase (dados, login e fotos).
const supabase = origin(process.env.NEXT_PUBLIC_SUPABASE_URL);
const supabaseWs = supabase.replace(/^http/, "ws");
// Nas pré-visualizações a Vercel mostra uma barra de comentários; em produção não.
const vercelLive = isPreview ? " https://vercel.live" : "";

/**
 * Content Security Policy: a lista de sítios de onde o navegador pode carregar coisas.
 * Tudo o que não está aqui é bloqueado: scripts de terceiros, analytics, iframes, etc.
 */
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""}${vercelLive}`,
  "style-src 'self' 'unsafe-inline'",
  `img-src 'self' data: blob: ${supabase}${vercelLive}`.trim(),
  "font-src 'self'",
  `connect-src 'self' ${supabase} ${supabaseWs}${vercelLive}`.trim(),
  `frame-src ${isPreview ? "https://vercel.live" : "'none'"}`,
  "frame-ancestors 'none'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "worker-src 'self' blob:",
  "manifest-src 'self'",
  ...(isDev ? [] : ["upgrade-insecure-requests"]),
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: csp },
  // Ninguém pode meter a app dentro de outro site (proteção contra páginas falsas por cima).
  { key: "X-Frame-Options", value: "DENY" },
  // O navegador não tenta adivinhar o tipo de ficheiro (um "jpg" nunca corre como script).
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  // A app não usa câmara, microfone nem localização.
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()" },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
  { key: "X-Robots-Tag", value: "noindex, nofollow" },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  experimental: {
    // Fotos do catálogo (o telemóvel reduz a imagem antes de enviar; isto é só uma margem).
    serverActions: { bodySizeLimit: "4mb" },
  },
  async headers() {
    return [{ source: "/(.*)", headers: securityHeaders }];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
