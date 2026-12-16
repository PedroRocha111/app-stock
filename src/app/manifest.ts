import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Stock Builder",
    short_name: "Stock Builder",
    description: "Gestão de stock e rentabilidade para revenda.",
    id: "/",
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: "#0a0a0a",
    theme_color: "#0a0a0a",
    lang: "pt-PT",
    icons: [
      { src: "/icon-192-v2.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512-v2.png", sizes: "512x512", type: "image/png" },
      // "maskable": ícone a ocupar o quadrado todo, com o logótipo dentro da zona segura.
      // O Android corta-o em círculo (ou outra forma) sem pôr fundo branco à volta.
      { src: "/icon-maskable-192-v2.png", sizes: "192x192", type: "image/png", purpose: "maskable" },
      { src: "/icon-maskable-512-v2.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
