"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { X } from "lucide-react";
import { Avatar } from "@/components/avatar";
import type { AvatarLook } from "@/lib/gamificacao/catalogo";
import { RELEASE_REMINDER, missedPhrase, type Missed } from "@/lib/vicks-recados";

const KEY = "aviks:vicks-fechado";

/**
 * Bolinha do Vicks no canto da tela inicial: acena e sorri, abre um balão com o recado do dia
 * e pode ser fechada no X (volta no dia seguinte).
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
  const [visible, setVisible] = useState(false);
  const [open, setOpen] = useState(false);
  const [recado, setRecado] = useState<string | null>(null);

  // De vez em quando o recado muda: o que ficou para trás, o lembrete das edições ou as estrelas.
  // O que ficou para trás ontem tem prioridade; sem isso, alterna o lembrete das edições e o recado das estrelas.
  const optionsKey = (petAlert ? [petAlert] : missed.length ? missed.map(missedPhrase) : remaining > 0 && newsOn ? [RELEASE_REMINDER, ""] : []).join("\n");

  useEffect(() => {
    let closed = false;
    try {
      closed = localStorage.getItem(KEY) === today;
    } catch {}
    // A bolinha aparece sempre. O balão abre sozinho por alguns segundos, a não ser que o recado já tenha sido
    // fechado hoje (aí só abre ao tocar na bolinha).
    const appear = setTimeout(() => {
      const options = optionsKey ? optionsKey.split("\n") : [];
      setRecado(options.length ? options[Math.floor(Math.random() * options.length)] || null : null);
      setVisible(true);
    }, 300);
    // Fechado hoje no X: não aparece mais até amanhã.
    const show = setTimeout(() => !closed && setOpen(true), 350);
    return () => {
      clearTimeout(appear);
      clearTimeout(show);
    };
  }, [today, optionsKey]);

  if (!visible || !open) return null;

  const close = () => {
    try {
      localStorage.setItem(KEY, today);
    } catch {}
    // Esconde o recado até amanhã.
    setOpen(false);
    setVisible(false);
  };

  const falta = 4 - done;
  const message =
    recado ??
    (done >= 4
      ? "Estrela de ouro garantida hoje! Que tal gastar seus Vicoins na lojinha?"
      : done === 0
        ? "Bora começar? Cada seção concluída vira estrela e Vicoin."
        : `Faltam ${falta} ${falta === 1 ? "seção" : "seções"} para a estrela de ouro. Você consegue!`);

  // Recado do Vicks dentro da página (não flutua): no app do iPhone, o que fica preso ao canto da tela saía do lugar.
  const link = petAlert && recado === petAlert ? "/vicks" : done >= 4 ? "/loja" : "/estrelas";
  return (
    <div className="vicks-pop flex items-start gap-3" role="status">
      <span className="size-14 shrink-0 overflow-hidden rounded-full bg-gradient-to-b from-[#eef4fb] to-[#cfdcec] shadow ring-2 ring-gold-500">
        <Avatar look={{ ...look, equipped: { ...look.equipped, fundo: undefined } }} animated crop className="size-full" title="Vicks acenando" />
      </span>
      <div className="relative min-w-0 flex-1 rounded-2xl border border-line bg-surface px-4 py-3 pr-11 text-sm shadow-sm">
        <span aria-hidden className="absolute top-5 -left-1.5 size-3 rotate-45 border-b border-l border-line bg-surface" />
        <p className="font-semibold text-navy-800">Oi, {name}!</p>
        <p className="mt-0.5 leading-snug text-ink-soft">{message}</p>
        <Link href={link} className="mt-1.5 inline-block text-xs font-semibold text-gold-600 hover:underline">
          {petAlert && recado === petAlert ? "Cuidar do Vicks" : done >= 4 ? "Ir para a lojinha" : "Ver minhas estrelas"} ›
        </Link>
        <button
          type="button"
          onClick={close}
          aria-label="Esconder o recado do Vicks até amanhã"
          className="absolute top-2 right-2 flex size-8 items-center justify-center rounded-full text-ink-soft hover:bg-mist hover:text-navy-800"
        >
          <X className="size-4" aria-hidden />
        </button>
      </div>
    </div>
  );
}
