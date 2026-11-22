"use client";

import { useState } from "react";
import { Check, Copy, MessageCircle, Share2 } from "lucide-react";

const LINK = "https://educacao.aviks.com.br/login?modo=cadastro";
const TEXTO = `Estou usando o Aviks Rotina: cursos, idiomas, notícias, Bíblia, leitura e treino numa rotina do tamanho do seu tempo, com o Vicks crescendo junto. Vem comigo! ${LINK}`;

/** Convite: compartilhar (menu do celular), WhatsApp ou copiar o link de cadastro. */
export function InviteCard() {
  const [copied, setCopied] = useState(false);
  async function share() {
    if (navigator.share) {
      await navigator.share({ title: "Aviks Rotina", text: TEXTO }).catch(() => {});
      return;
    }
    await copy();
  }
  async function copy() {
    try {
      await navigator.clipboard.writeText(TEXTO);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {}
  }
  return (
    <div className="rounded-3xl bg-gradient-to-br from-navy-800 to-navy-900 p-5 text-white sm:p-6">
      <p className="text-4xl" aria-hidden>💌</p>
      <h2 className="mt-2 font-display text-xl font-bold">Convide alguém para o mundo Vicks</h2>
      <p className="mt-1 text-sm text-white/80">A pessoa recebe o link de cadastro e monta a rotina dela em poucos minutos.</p>
      <p className="mt-4 rounded-xl bg-white/10 p-3 text-sm break-words">{TEXTO}</p>
      <div className="mt-4 grid gap-2 sm:grid-cols-3">
        <button type="button" onClick={share} className="flex min-h-12 items-center justify-center gap-2 rounded-xl bg-gold-500 font-bold text-navy-950 hover:bg-gold-600">
          <Share2 className="size-5" aria-hidden /> Enviar convite
        </button>
        <a href={`https://wa.me/?text=${encodeURIComponent(TEXTO)}`} target="_blank" rel="noopener"
          className="flex min-h-12 items-center justify-center gap-2 rounded-xl bg-[#25D366] font-bold text-white">
          <MessageCircle className="size-5" aria-hidden /> WhatsApp
        </a>
        <button type="button" onClick={copy} className="flex min-h-12 items-center justify-center gap-2 rounded-xl bg-white/15 font-bold hover:bg-white/25">
          {copied ? <Check className="size-5" aria-hidden /> : <Copy className="size-5" aria-hidden />} {copied ? "Copiado!" : "Copiar convite"}
        </button>
      </div>
    </div>
  );
}
