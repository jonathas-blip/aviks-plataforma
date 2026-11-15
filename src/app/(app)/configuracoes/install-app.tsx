"use client";

import { useEffect, useState } from "react";
import { Check, Copy, Download, EllipsisVertical, Share, SquarePlus } from "lucide-react";

/** Evento do Chrome/Edge/Android que permite abrir a instalação por um botão próprio. */
type BeforeInstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

type Platform = "ios" | "android" | "desktop";

function detectPlatform(): Platform {
  const ua = navigator.userAgent;
  const iPadOS = navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1;
  if (/iphone|ipad|ipod/i.test(ua) || iPadOS) return "ios";
  if (/android/i.test(ua)) return "android";
  return "desktop";
}

function isStandalone() {
  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    (navigator as Navigator & { standalone?: boolean }).standalone === true
  );
}

export function InstallApp() {
  const [ready, setReady] = useState(false);
  const [platform, setPlatform] = useState<Platform>("desktop");
  const [installed, setInstalled] = useState(false);
  const [secure, setSecure] = useState(true);
  const [prompt, setPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [copied, setCopied] = useState(false);
  const [address, setAddress] = useState("");

  useEffect(() => {
    // Detecção feita só no navegador (depende do aparelho); a página funciona sem ela.
    /* eslint-disable react-hooks/set-state-in-effect */
    setPlatform(detectPlatform());
    setInstalled(isStandalone());
    setSecure(window.isSecureContext);
    setAddress(window.location.origin);
    setReady(true);
    /* eslint-enable react-hooks/set-state-in-effect */

    const onPrompt = (e: Event) => {
      e.preventDefault();
      setPrompt(e as BeforeInstallPromptEvent);
    };
    const onInstalled = () => {
      setInstalled(true);
      setPrompt(null);
    };
    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  async function install() {
    if (!prompt) return;
    await prompt.prompt();
    const { outcome } = await prompt.userChoice;
    if (outcome === "accepted") setInstalled(true);
    setPrompt(null);
  }

  async function copyAddress() {
    try {
      await navigator.clipboard.writeText(address);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  }

  const header = (
    <div className="flex items-center gap-4">
      {/* eslint-disable-next-line @next/next/no-img-element -- ícone estático do próprio app */}
      <img src="/icons/icon-192.png" alt="" width={56} height={56} className="size-14 rounded-2xl" />
      <div>
        <p className="font-display font-semibold text-navy-800">AVIKs</p>
        <p className="text-sm text-ink-soft">Abre em tela cheia, com ícone na tela inicial, como um aplicativo.</p>
      </div>
    </div>
  );

  if (!ready) return header;

  if (installed) {
    return (
      <div className="space-y-4">
        {header}
        <p className="flex items-center gap-2 rounded-lg border border-success/30 bg-success/5 px-3 py-2 text-sm text-success" role="status">
          <Check className="size-4" aria-hidden /> O app já está instalado neste aparelho.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {header}

      {!secure && (
        <p className="rounded-lg border border-gold-500/40 bg-gold-100 px-3 py-2 text-sm text-ink">
          A instalação fica disponível no endereço publicado da plataforma (com HTTPS). Neste endereço de teste o navegador não
          permite instalar.
        </p>
      )}

      {prompt && (
        <button
          type="button"
          onClick={install}
          className="flex min-h-12 w-full items-center justify-center gap-2 rounded-lg bg-navy-800 px-5 font-semibold text-white hover:bg-navy-700 sm:w-auto"
        >
          <Download className="size-5" aria-hidden />
          {platform === "desktop" ? "Instalar neste computador" : "Instalar o app"}
        </button>
      )}

      {platform === "ios" && (
        <ol className="space-y-3 text-sm text-ink">
          <Step n={1}>Abra este endereço no <strong>Safari</strong>.</Step>
          <Step n={2}>
            Toque em <Share className="mx-1 inline size-4 align-[-3px] text-navy-700" aria-label="Compartilhar" />
            <strong>Compartilhar</strong>, na barra do navegador.
          </Step>
          <Step n={3}>
            Escolha <SquarePlus className="mx-1 inline size-4 align-[-3px] text-navy-700" aria-hidden />
            <strong>Adicionar à Tela de Início</strong> e confirme em <strong>Adicionar</strong>.
          </Step>
        </ol>
      )}

      {platform === "android" && !prompt && (
        <ol className="space-y-3 text-sm text-ink">
          <Step n={1}>Abra este endereço no <strong>Chrome</strong>.</Step>
          <Step n={2}>
            Toque no menu <EllipsisVertical className="mx-1 inline size-4 align-[-3px] text-navy-700" aria-label="menu" /> no canto
            superior.
          </Step>
          <Step n={3}>
            Escolha <strong>Instalar app</strong> (ou <strong>Adicionar à tela inicial</strong>) e confirme.
          </Step>
        </ol>
      )}

      {platform === "desktop" && (
        <div className="space-y-3 text-sm text-ink">
          <p>Para instalar no celular, abra este endereço no navegador do celular, entre com sua conta e volte a Configurações:</p>
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <code className="min-w-0 flex-1 truncate rounded-lg border border-line bg-mist px-3 py-2.5 text-sm">{address}</code>
            <button
              type="button"
              onClick={copyAddress}
              className="flex min-h-11 items-center justify-center gap-2 rounded-lg border border-line bg-surface px-4 font-semibold text-navy-800 hover:bg-mist"
            >
              {copied ? <Check className="size-4" aria-hidden /> : <Copy className="size-4" aria-hidden />}
              {copied ? "Copiado" : "Copiar endereço"}
            </button>
          </div>
          <p className="text-ink-soft">
            No iPhone a instalação é pelo Safari (Compartilhar → Adicionar à Tela de Início). No Android, pelo Chrome (menu → Instalar
            app).
          </p>
        </div>
      )}
    </div>
  );
}

function Step({ n, children }: { n: number; children: React.ReactNode }) {
  return (
    <li className="flex gap-3">
      <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-navy-800 text-xs font-bold text-gold-500">{n}</span>
      <span className="pt-0.5 leading-relaxed">{children}</span>
    </li>
  );
}
