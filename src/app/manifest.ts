import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "App Stock",
    short_name: "Stock",
    description: "Gestão de stock e rentabilidade para revenda.",
    start_url: "/",
    display: "standalone",
    background_color: "#f6f7f8",
    theme_color: "#059669",
    lang: "pt-PT",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
