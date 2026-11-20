"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { cn } from "@/lib/cn";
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
  // Canto de baixo da área VISÍVEL (visualViewport): com zoom ou barra do navegador mexendo, a bolinha continua
  // no canto e do mesmo tamanho, em vez de "descer" junto com a página.
  const [vv, setVv] = useState<{ x: number; y: number; scale: number } | null>(null);
  useEffect(() => {
    const v = window.visualViewport;
    if (!v) return;
    let frame = 0;
    const update = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => setVv({ x: v.offsetLeft + v.width, y: v.offsetTop + v.height, scale: v.scale }));
    };
    update();
    v.addEventListener("resize", update);
    v.addEventListener("scroll", update);
    window.addEventListener("scroll", update, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      v.removeEventListener("resize", update);
      v.removeEventListener("scroll", update);
      window.removeEventListener("scroll", update);
    };
  }, []);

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
    const show = setTimeout(() => !closed && setOpen(true), 1200);
    const hide = setTimeout(() => setOpen(false), optionsKey ? 12000 : 7500);
    return () => {
      clearTimeout(appear);
      clearTimeout(show);
      clearTimeout(hide);
    };
  }, [today, optionsKey]);

  if (!visible) return null;

  const close = () => {
    try {
      localStorage.setItem(KEY, today);
    } catch {}
    // Some só nesta visita; na próxima abertura da tela a bolinha volta (sem abrir o balão sozinha hoje).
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

  // Desenhada direto no <body> (portal): nenhum bloco da página com transformação ou rolagem própria consegue
  // "prender" a bolinha fora do canto da tela. (Só chega aqui no navegador: `visible` liga depois de montar.)
  return createPortal(
    <div
      className={cn("fixed z-40 flex flex-col items-end gap-2", !vv && "right-4 sm:right-6")}
      style={
        vv
          ? {
              // Preso ao canto inferior direito da área visível; escala inversa ao zoom mantém o tamanho.
              left: 0,
              top: 0,
              transformOrigin: "100% 100%",
              transform: `translate(calc(${vv.x}px - 100% - ${16 / vv.scale}px), calc(${vv.y}px - 100% - ${16 / vv.scale}px - env(safe-area-inset-bottom))) scale(${1 / vv.scale})`,
            }
          : { bottom: "calc(1rem + env(safe-area-inset-bottom))" }
      }
    >
      {open && (
        <div className="vicks-pop relative max-w-[17rem] rounded-2xl border border-line bg-surface px-4 py-3 text-sm text-ink shadow-xl" role="status">
          <p className="font-semibold text-navy-800">Oi, {name}!</p>
          <p className="mt-0.5 leading-snug text-ink-soft">{message}</p>
          <Link
            href={petAlert && recado === petAlert ? "/vicks" : done >= 4 ? "/loja" : "/estrelas"}
            className="mt-2 inline-block text-xs font-semibold text-gold-600 hover:underline"
          >
            {petAlert && recado === petAlert ? "Cuidar do Vicks" : done >= 4 ? "Ir para a lojinha" : "Ver minhas estrelas"}
          </Link>
          <span aria-hidden className="absolute -bottom-1.5 right-8 size-3 rotate-45 border-r border-b border-line bg-surface" />
        </div>
      )}
      <div className="relative">
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-label={open ? "Fechar recado do Vicks" : "Abrir recado do Vicks"}
          className="block size-[4.75rem] overflow-hidden rounded-full bg-gradient-to-b from-[#eef4fb] to-[#cfdcec] shadow-lg ring-[3px] ring-gold-500 transition-transform hover:scale-105 sm:size-20"
        >
          <Avatar look={{ ...look, equipped: { ...look.equipped, fundo: undefined } }} animated crop className="size-full" title="Vicks acenando" />
        </button>
        <button
          type="button"
          onClick={close}
          aria-label="Esconder o Vicks"
          className="absolute -top-2 -left-2 flex size-7 items-center justify-center rounded-full border border-line bg-surface text-ink-soft shadow hover:text-navy-800"
        >
          <X className="size-3.5" aria-hidden />
        </button>
      </div>
    </div>,
    document.body,
  );
}
