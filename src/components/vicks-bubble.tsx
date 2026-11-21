"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { X } from "lucide-react";
import { Avatar } from "@/components/avatar";
import type { AvatarLook } from "@/lib/gamificacao/catalogo";
import { RELEASE_REMINDER, missedPhrase, type Missed } from "@/lib/vicks-recados";

/** Dia em que a pessoa fechou o balão (não abre sozinho de novo hoje) e dia em que escondeu a bolinha. */
const KEY_BALLOON = "aviks:vicks-balao-fechado";
const KEY_HIDDEN = "aviks:vicks-fechado";

const read = (k: string) => {
  try {
    return localStorage.getItem(k);
  } catch {
    return null;
  }
};
const write = (k: string, v: string) => {
  try {
    localStorage.setItem(k, v);
  } catch {}
};

/**
 * Bolinha do Vicks flutuando no canto da tela inicial. Abre um balão de fala com o recado do dia;
 * o X do balão fecha o recado (tocar na bolinha abre de novo) e o X da bolinha esconde o Vicks até amanhã.
 * Vai direto para o <body> (portal): assim nada da página empurra a bolinha para fora do lugar no iPhone.
 */
export function VicksBubble({
  look,
  name,
  done,
  today,
  missed = [],
  remaining = 0,
  newsOn = false,
  petAlert = null,
}: {
  look: AvatarLook;
  name: string;
  done: number;
  today: string;
  missed?: Missed[];
  remaining?: number;
  newsOn?: boolean;
  petAlert?: string | null;
}) {
  const [mounted, setMounted] = useState(false);
  const [hidden, setHidden] = useState(true);
  const [open, setOpen] = useState(false);
  const [recado, setRecado] = useState<string | null>(null);

  // O que ficou para trás ontem tem prioridade; sem isso, alterna o lembrete das edições e o recado das estrelas.
  const optionsKey = (petAlert ? [petAlert] : missed.length ? missed.map(missedPhrase) : remaining > 0 && newsOn ? [RELEASE_REMINDER, ""] : []).join("\n");

  useEffect(() => {
    const options = optionsKey ? optionsKey.split("\n") : [];
    const hiddenToday = read(KEY_HIDDEN) === today;
    const balloonClosed = read(KEY_BALLOON) === today;
    const appear = setTimeout(() => {
      setMounted(true);
      setRecado(options.length ? options[Math.floor(Math.random() * options.length)] || null : null);
      setHidden(hiddenToday);
    }, 400);
    // O balão abre sozinho uma vez por dia, um instante depois da bolinha.
    const talk = setTimeout(() => !hiddenToday && !balloonClosed && setOpen(true), 1100);
    return () => {
      clearTimeout(appear);
      clearTimeout(talk);
    };
  }, [today, optionsKey]);

  if (!mounted || hidden) return null;

  const closeBalloon = () => {
    write(KEY_BALLOON, today);
    setOpen(false);
  };
  const hideVicks = () => {
    write(KEY_HIDDEN, today);
    setOpen(false);
    setHidden(true);
  };

  const falta = 4 - done;
  const message =
    recado ??
    (done >= 4
      ? "Estrela de ouro garantida hoje! Que tal gastar seus Vicoins na lojinha?"
      : done === 0
        ? "Bora começar? Cada seção concluída vira estrela e Vicoin."
        : `Faltam ${falta} ${falta === 1 ? "seção" : "seções"} para a estrela de ouro. Você consegue!`);
  const petTalk = petAlert && recado === petAlert;
  const link = petTalk ? "/vicks" : done >= 4 ? "/loja" : "/estrelas";
  const linkText = petTalk ? "Cuidar do Vicks" : done >= 4 ? "Ir para a lojinha" : "Ver minhas estrelas";

  return createPortal(
    <div
      className="pointer-events-none fixed z-30 flex flex-col items-end gap-2"
      style={{ right: "max(1rem, env(safe-area-inset-right))", bottom: "calc(1rem + env(safe-area-inset-bottom))" }}
    >
      {open && (
        <div
          role="status"
          className="vicks-pop pointer-events-auto relative mr-2 w-[min(18rem,calc(100vw-2rem))] origin-bottom-right rounded-3xl border-2 border-gold-500 bg-white px-4 pt-3 pb-3.5 pr-11 text-sm shadow-2xl"
        >
          {/* Rabinho do balão apontando para o Vicks */}
          <span aria-hidden className="absolute -bottom-2 right-8 size-4 rotate-45 border-r-2 border-b-2 border-gold-500 bg-white" />
          <p className="font-display text-base font-bold text-navy-800">Oi, {name}! 👋</p>
          <p className="mt-1 leading-snug text-ink-soft">{message}</p>
          <Link
            href={link}
            className="mt-2.5 inline-flex min-h-9 items-center rounded-full bg-gold-500 px-3.5 text-xs font-bold text-navy-800 shadow-sm hover:bg-gold-600 hover:text-white"
          >
            {linkText} ›
          </Link>
          <button
            type="button"
            onClick={closeBalloon}
            aria-label="Fechar o recado do Vicks"
            className="absolute top-2 right-2 flex size-9 items-center justify-center rounded-full text-ink-soft hover:bg-mist hover:text-navy-800"
          >
            <X className="size-4" aria-hidden />
          </button>
        </div>
      )}

      <div className="pointer-events-auto relative">
        <button
          type="button"
          onClick={() => (open ? closeBalloon() : setOpen(true))}
          aria-label={open ? "Fechar o recado do Vicks" : "Ver o recado do Vicks"}
          aria-expanded={open}
          className="vicks-pop block size-16 overflow-hidden rounded-full bg-gradient-to-b from-[#eef4fb] to-[#cfdcec] shadow-xl ring-4 ring-gold-500 transition-transform active:scale-95 sm:size-[4.5rem]"
        >
          <Avatar look={{ ...look, equipped: { ...look.equipped, fundo: undefined } }} animated crop className="size-full" title="Vicks acenando" />
        </button>
        {!open && (
          <>
            {/* Bolinha de aviso: tem recado esperando */}
            <span aria-hidden className="absolute -top-0.5 -left-0.5 flex size-4">
              <span className="absolute inset-0 animate-ping rounded-full bg-gold-500 opacity-75" />
              <span className="relative size-4 rounded-full border-2 border-white bg-gold-500" />
            </span>
            <button
              type="button"
              onClick={hideVicks}
              aria-label="Esconder o Vicks até amanhã"
              className="absolute -top-2 -right-2 flex size-7 items-center justify-center rounded-full border-2 border-white bg-navy-800 text-white shadow-md hover:bg-wine"
            >
              <X className="size-3.5" aria-hidden />
            </button>
          </>
        )}
      </div>
    </div>,
    document.body,
  );
}
