"use client";

import { useEffect, useState, useTransition } from "react";
import { Loader2, X } from "lucide-react";
import { Avatar } from "@/components/avatar";
import { VicoinIcon } from "@/components/vicoin";
import type { AvatarLook } from "@/lib/gamificacao/catalogo";
import { CARE_MAX_COINS, careMessage } from "@/lib/gamificacao/pet";
import { claimCareReward } from "../vicks/actions";
import { cn } from "@/lib/cn";

/**
 * Pop-up semanal (a partir de segunda): nota do cuidado com o Vicks na semana passada, recado ao tutor e o botão de
 * resgatar o prêmio (até 10 Vicoins). Fechar sem resgatar esconde só até o dia seguinte.
 */
export function CareReward({ report, look }: { report: { weekStart: string; score: number; coins: number }; look: AvatarLook }) {
  const key = `aviks-cuidado-${report.weekStart}-${new Date().toISOString().slice(0, 10)}`;
  const [open, setOpen] = useState(false);
  const [done, setDone] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const msg = careMessage(report.score);
  const stars = Math.round(report.score / 20);

  useEffect(() => {
    const t = setTimeout(() => {
      let hidden = false;
      try {
        hidden = localStorage.getItem(key) === "1";
      } catch {
        // sem armazenamento: mostra normalmente
      }
      setOpen(!hidden);
    }, 500);
    return () => clearTimeout(t);
  }, [key]);

  const close = () => {
    try {
      localStorage.setItem(key, "1");
    } catch {
      // ignora
    }
    setOpen(false);
  };

  if (!open) return null;
  const [y, m, d] = report.weekStart.split("-");
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center" role="dialog" aria-modal="true" aria-label="Nota do cuidado com o Vicks">
      <button type="button" aria-label="Fechar" onClick={close} className="absolute inset-0 bg-navy-950/60" />
      <div className="vicks-pop relative w-full max-w-sm overflow-hidden rounded-t-3xl bg-surface shadow-2xl sm:rounded-3xl">
        <button type="button" onClick={close} aria-label="Fechar" className="absolute top-3 right-3 z-10 flex size-10 items-center justify-center rounded-full bg-white/80 text-ink-soft hover:bg-white">
          <X className="size-5" />
        </button>
        <div className={cn("px-5 pt-6 pb-4 text-center", report.score >= 75 ? "bg-gradient-to-b from-[#fff3c4] to-surface" : report.score >= 55 ? "bg-gradient-to-b from-[#dff0ff] to-surface" : "bg-gradient-to-b from-[#ffe1e6] to-surface")}>
          <p className="text-xs font-semibold tracking-[0.16em] text-ink-soft uppercase">Cuidado da semana · desde {d}/{m}/{y.slice(2)}</p>
          <div className="mx-auto mt-2 h-32 w-28">
            <Avatar look={{ ...look, equipped: { ...look.equipped, fundo: undefined } }} animated expression={report.score >= 75 ? "feliz" : report.score >= 55 ? "normal" : "triste"} bare className="size-full" title="Vicks" />
          </div>
          <p className="mt-1 font-display text-5xl leading-none font-black text-navy-800 tabular-nums">
            {report.score}
            <span className="text-xl text-ink-soft">/100</span>
          </p>
          <p className="mt-1 text-2xl tracking-widest" aria-label={`${stars} de 5 estrelas`}>
            {"★".repeat(stars)}
            <span className="text-line">{"★".repeat(5 - stars)}</span>
          </p>
          <h2 className="mt-2 font-display text-xl font-bold text-navy-800">
            {msg.emoji} {msg.title}
          </h2>
          <p className="mt-1 text-sm text-ink-soft">{msg.text}</p>
        </div>
        <div className="px-5 pb-5">
          <div className="flex items-center justify-center gap-2 rounded-2xl bg-mist py-3 text-sm font-semibold text-navy-800">
            Prêmio: <VicoinIcon className="size-6" /> <span className="font-display text-xl font-bold text-[#1f5a9e]">{report.coins}</span>
            <span className="text-xs text-ink-soft">de {CARE_MAX_COINS}</span>
          </div>
          {done ? (
            <p role="status" className="mt-3 rounded-xl bg-success/10 py-3 text-center text-sm font-bold text-success">
              {done}
            </p>
          ) : (
            <button
              type="button"
              disabled={pending}
              onClick={() =>
                start(async () => {
                  const r = await claimCareReward();
                  setDone(r.message);
                  setTimeout(() => setOpen(false), 2200);
                })
              }
              className="mt-3 flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-gold-500 text-sm font-bold text-navy-950 shadow hover:bg-gold-600 hover:text-white"
            >
              {pending && <Loader2 className="size-4 animate-spin" aria-hidden />}
              {report.coins ? `Resgatar ${report.coins} Vicoins` : "Ok, vou cuidar melhor!"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
