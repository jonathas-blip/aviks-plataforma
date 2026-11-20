"use client";

import { useEffect } from "react";

/**
 * O app instalado no celular fica aberto em segundo plano e, ao voltar, mostra a página antiga.
 * Sempre que a tela volta a ficar visível (e a cada 10 min), confere a versão publicada; se mudou, recarrega.
 */
export function AutoUpdate() {
  useEffect(() => {
    let base: string | null = null;
    const check = async () => {
      try {
        const r = await fetch("/versao", { cache: "no-store" });
        if (!r.ok) return;
        const { v } = (await r.json()) as { v: string };
        if (base === null) base = v;
        else if (v !== base && v !== "dev") window.location.reload();
      } catch {
        // Sem rede: tenta de novo na próxima vez.
      }
    };
    const onVisible = () => {
      if (document.visibilityState === "visible") void check();
    };
    void check();
    // iPhone (app da Tela de Início): ao fechar o teclado, força o recálculo da tela; sem isso ela pode continuar
    // "encolhida" e o que é fixo (bolinha do Vicks, janelas) fica flutuando no meio.
    const onFocusOut = () => setTimeout(() => window.scrollTo(window.scrollX, window.scrollY), 80);
    document.addEventListener("focusout", onFocusOut);
    document.addEventListener("visibilitychange", onVisible);
    window.addEventListener("pageshow", onVisible);
    const timer = setInterval(check, 10 * 60 * 1000);
    return () => {
      document.removeEventListener("visibilitychange", onVisible);
      document.removeEventListener("focusout", onFocusOut);
      window.removeEventListener("pageshow", onVisible);
      clearInterval(timer);
    };
  }, []);
  return null;
}
