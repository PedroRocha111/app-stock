import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    // Fotos do catálogo (o telemóvel reduz a imagem antes de enviar; isto é só uma margem).
    serverActions: { bodySizeLimit: "4mb" },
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
