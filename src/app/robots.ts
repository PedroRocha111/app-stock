import type { MetadataRoute } from "next";

// A app é privada: nenhum motor de busca deve guardar as páginas.
export default function robots(): MetadataRoute.Robots {
  return { rules: [{ userAgent: "*", disallow: "/" }] };
}
