"use client";

import { useEffect } from "react";

/** Registra o service worker mínimo (requisito para o app ser instalável). Só em contexto seguro (HTTPS ou localhost). */
export function ServiceWorkerRegister() {
  useEffect(() => {
    if (!("serviceWorker" in navigator) || !window.isSecureContext) return;
    navigator.serviceWorker.register("/sw.js", { scope: "/", updateViaCache: "none" }).catch(() => {
      // Sem service worker o app continua funcionando; só a instalação fica indisponível.
    });
  }, []);
  return null;
}
