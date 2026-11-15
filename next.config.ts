import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Imagem Docker enxuta: só o servidor e as dependências realmente usadas (deploy/Dockerfile).
  output: "standalone",
  cacheComponents: true,
  partialPrefetching: true,
  // argon2 é módulo nativo: carregado do node_modules em tempo de execução, não empacotado.
  serverExternalPackages: ["argon2"],
  poweredByHeader: false,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(self), geolocation=()" },
          // Uso restrito: nenhuma página (nem arquivos) deve aparecer em buscadores.
          { key: "X-Robots-Tag", value: "noindex, nofollow, noarchive" },
        ],
      },
      {
        source: "/sw.js",
        headers: [
          { key: "Content-Type", value: "application/javascript; charset=utf-8" },
          { key: "Cache-Control", value: "no-cache, no-store, must-revalidate" },
          { key: "Content-Security-Policy", value: "default-src 'self'; script-src 'self'" },
        ],
      },
    ];
  },
};

export default nextConfig;
