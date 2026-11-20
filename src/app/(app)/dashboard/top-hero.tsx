"use client";

import { useState } from "react";
import Link from "next/link";
import { PawPrint, X } from "lucide-react";
import { Avatar, StarIcon } from "@/components/avatar";
import { VicoinIcon } from "@/components/vicoin";
import { STARS, type AvatarLook, type Tier } from "@/lib/gamificacao/catalogo";
import { ACHIEVEMENTS, MONTH_GIFT_CHECKINS, weeklyBonusFor } from "@/lib/gamificacao/conquistas";
import { GREEN_COINS } from "@/lib/gamificacao/treinos";
import { READING_COINS } from "@/lib/gamificacao/leitura";
import { cn } from "@/lib/cn";
import type { Expression } from "@/lib/gamificacao/pet";

const ORDER: Tier[] = ["azul", "bronze", "prata", "ouro"];
const NAME: Record<Tier, string> = { azul: "Azul", bronze: "Bronze", prata: "Prata", ouro: "Ouro" };

/** Faixa do topo: Vicks animado, saldo em Vicoins e a estrela do dia (toque para ver como funciona). */
export function TopHero({
  look,
  balance,
  tier,
  done,
  expression,
  moodEmoji,
}: {
  look: AvatarLook;
  balance: number;
  tier: Tier | null;
  done: number;
  expression: Expression;
  moodEmoji: string;
}) {
  const [open, setOpen] = useState(false);
  const next = ORDER.find((t) => STARS[t].sections > done);
  const levels = ACHIEVEMENTS.filter((a) => a.metric === "level");

  return (
    <>
      <section className="relative grid grid-cols-[auto_1fr_auto] items-center gap-x-3 gap-y-1 rounded-3xl border border-line bg-gradient-to-r from-[#eef4fb] via-surface to-[#fff8e6] px-3 pt-2.5 pb-2 shadow-sm">
        {/* A faixa inteira leva para Cuidar do Vicks; saldo e estrela ficam por cima com as próprias ações. */}
        <Link href="/vicks" aria-label="Cuidar do Vicks" className="absolute inset-0 rounded-3xl" />
        <h2 className="pointer-events-none relative col-span-3 flex items-center justify-center border-b border-line/70 pb-1.5 font-display text-base font-bold text-navy-800">
          <span className="flex items-center gap-1.5">
            <PawPrint className="size-5 text-gold-600" aria-hidden /> Cuide do seu Vicks
          </span>
          <span className="absolute right-0 text-xs font-semibold text-[#1f5a9e]">Abrir ›</span>
        </h2>
        {/* Vicks de corpo inteiro (sem zoom), com o humor do bichinho virtual */}
        <div className="pointer-events-none relative h-[5.5rem] w-[4.5rem] shrink-0">
          <Avatar look={{ ...look, equipped: { ...look.equipped, fundo: undefined } }} animated expression={expression} className="size-full" title="Vicks" />
          <span className="absolute -right-1 bottom-0 flex size-6 items-center justify-center rounded-full bg-white text-sm shadow ring-1 ring-line" aria-hidden>
            {moodEmoji}
          </span>
        </div>

        {/* Saldo */}
        <Link
          href="/loja"
          aria-label={`${balance} Vicoins, abrir a loja`}
          className="relative flex flex-col items-center justify-center gap-0.5 justify-self-center rounded-2xl px-3 py-1.5 hover:bg-white/70"
        >
          <span className="flex items-center gap-1.5">
            <VicoinIcon className="size-9" />
            <span className="font-display text-2xl leading-none font-bold text-[#1f5a9e] tabular-nums">{balance}</span>
          </span>
          <span className="text-[11px] font-semibold text-ink-soft">Vicoins</span>
        </Link>

        {/* Estrela do dia */}
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Estrela de hoje: ver como funcionam as estrelas"
          className="relative flex w-24 flex-col items-center gap-0.5 rounded-2xl px-1 py-1.5 text-center hover:bg-white/70"
        >
          <StarIcon tier={tier} className={cn("size-12 drop-shadow", !tier && "opacity-40 grayscale")} />
          <span className="text-[11px] leading-tight font-bold text-navy-800">{tier ? `Estrela ${NAME[tier]}` : "Estrela de hoje"}</span>
          <span className="text-[10px] leading-tight text-ink-soft">
            {next ? `+${STARS[next].sections - done} ${STARS[next].sections - done === 1 ? "seção" : "seções"} p/ ${NAME[next].toLowerCase()}` : "Ouro garantido!"}
          </span>
        </button>
      </section>

      {open && (
        <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center" role="dialog" aria-modal="true" aria-label="Como funcionam as estrelas">
          <button type="button" aria-label="Fechar" onClick={() => setOpen(false)} className="absolute inset-0 bg-navy-950/60" />
          <div className="vicks-pop relative max-h-[88dvh] w-full max-w-md overflow-y-auto rounded-t-3xl bg-surface p-5 shadow-2xl sm:rounded-3xl">
            <button type="button" onClick={() => setOpen(false)} aria-label="Fechar" className="absolute top-3 right-3 flex size-10 items-center justify-center rounded-full text-ink-soft hover:bg-mist">
              <X className="size-5" />
            </button>
            <h2 className="font-display text-xl font-bold text-navy-800">Como funcionam as estrelas</h2>
            <p className="mt-1 text-sm text-ink-soft">
              Cada seção concluída no dia sobe a sua estrela. Treinar ou bater a meta de leitura já garante a azul. A estrela do dia vira Vicoins para a loja.
            </p>

            <table className="mt-4 w-full text-sm">
              <thead>
                <tr className="text-left text-xs text-ink-soft">
                  <th className="pb-2 font-semibold">Estrela</th>
                  <th className="pb-2 font-semibold">Seções no dia</th>
                  <th className="pb-2 text-right font-semibold">Recompensa</th>
                </tr>
              </thead>
              <tbody>
                {ORDER.map((t) => (
                  <tr key={t} className={cn("border-t border-line", tier === t && "bg-gold-100/60")}>
                    <td className="py-2">
                      <span className="flex items-center gap-2 font-semibold text-navy-800">
                        <StarIcon tier={t} className="size-7" /> {STARS[t].label.replace("Estrela ", "")}
                      </span>
                    </td>
                    <td className="py-2 text-ink-soft">{t === "ouro" ? "4 ou mais" : STARS[t].sections}</td>
                    <td className="py-2 text-right">
                      <span className="inline-flex items-center gap-1 font-bold text-[#1f5a9e]">
                        +{STARS[t].coins} <VicoinIcon className="size-5" />
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            <h3 className="mt-5 font-display text-base font-bold text-navy-800">Outras recompensas</h3>
            <ul className="mt-2 space-y-1.5 text-sm text-ink">
              <li>🏃 Treino com check-in: +{GREEN_COINS} Vicoins por dia</li>
              <li>📚 Meta de leitura cumprida: +{READING_COINS} Vicoins por dia</li>
              <li>📅 Semana perfeita de presença: +{weeklyBonusFor(1)} a +{weeklyBonusFor(7)} Vicoins (cresce a cada semana seguida)</li>
              <li>🎁 {MONTH_GIFT_CHECKINS} check-ins no mês: uma roupa ou um cenário de presente</li>
              <li>🏆 Conquistas: de +2 a +120 Vicoins cada</li>
            </ul>

            <h3 className="mt-5 font-display text-base font-bold text-navy-800">Subida de nível</h3>
            <p className="text-xs text-ink-soft">10 pontos por seção, +20 por dia completo; 150 pontos por nível.</p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {levels.map((a) => (
                <span key={a.id} className="inline-flex items-center gap-1 rounded-full bg-mist px-2.5 py-1 text-xs font-semibold text-navy-800">
                  Nível {a.goal}: +{a.coins} <VicoinIcon className="size-4" />
                </span>
              ))}
            </div>

            <div className="mt-5 grid grid-cols-2 gap-2">
              <Link href="/estrelas" className="flex min-h-11 items-center justify-center rounded-xl border border-line text-sm font-semibold text-navy-800 hover:bg-mist">
                Calendário de estrelas
              </Link>
              <Link href="/loja" className="flex min-h-11 items-center justify-center rounded-xl bg-navy-800 text-sm font-semibold text-white hover:bg-navy-700">
                Ir para a loja
              </Link>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
