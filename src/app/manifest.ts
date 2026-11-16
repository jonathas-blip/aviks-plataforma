import type { MetadataRoute } from "next";

/** Manifesto do app instalável (tela inicial do celular e atalho no computador). */
export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "Aviks Gestão de Rotina",
    short_name: "Aviks",
    description: "Rotina diária em um só lugar: estudo, fé, inglês, leitura e treinos, com estrelas, conquistas e o Vicks.",
    lang: "pt-BR",
    start_url: "/dashboard",
    scope: "/",
    display: "standalone",
    orientation: "portrait-primary",
    background_color: "#F5F3EE",
    theme_color: "#10243A",
    categories: ["productivity", "education", "health"],
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icons/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
