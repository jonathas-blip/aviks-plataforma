"use client";

import { useState } from "react";
import Link from "next/link";
import { X } from "lucide-react";
import { Avatar, StarIcon } from "@/components/avatar";
import { VicoinIcon } from "@/components/vicoin";
import { STARS, type AvatarLook, type Tier } from "@/lib/gamificacao/catalogo";
import { ACHIEVEMENTS, MONTH_GIFT_CHECKINS, weeklyBonusFor } from "@/lib/gamificacao/conquistas";
import { GREEN_COINS } from "@/lib/gamificacao/treinos";
import { READING_COINS } from "@/lib/gamificacao/leitura";
import { cn } from "@/lib/cn";

const ORDER: Tier[] = ["azul", "bronze", "prata", "ouro"];

/** Faixa do topo: Vicks animado, saldo em Vicoins e a estrela do dia (toque para ver como funciona). */
export function TopHero({ look, balance, tier, done }: { look: AvatarLook; balance: number; tier: Tier | null; done: number }) {
  const [open, setOpen] = useState(false);
  const next = ORDER.find((t) => STARS[t].sections > done);
  const levels = ACHIEVEMENTS.filter((a) => a.metric === "level");

  return (
    <>
      <section className="flex items-center gap-3 rounded-3xl border border-line bg-surface px-3 py-2 shadow-sm">
        <Link href="/armario" aria-label="Armário do Vicks" className="shrink-0">
          <Avatar look={{ ...look, equipped: { ...look.equipped, fundo: undefined } }} animated crop className="size-[4.5rem]" title="Vicks" />
        </Link>

        <Link href="/loja" className="flex min-h-11 items-center gap-1.5 rounded-full bg-[#eaf3fd] py-1 pr-3 pl-1 ring-1 ring-[#3f88d6]/30" aria-label={`${balance} Vicoins, abrir a loja`}>
          <VicoinIcon className="size-8" />
          <span className="font-display text-lg font-bold text-[#1f5a9e] tabular-nums">{balance}</span>
        </Link>

        <button
          type="button"
          onClick={() => setOpen(true)}
          className="ml-auto flex items-center gap-2 rounded-2xl px-2 py-1 text-right hover:bg-mist"
          aria-label="Estrela de hoje: ver como funcionam as estrelas"
        >
          <span className="min-w-0">
            <span className="block text-[11px] font-semibold tracking-[0.12em] text-gold-600 uppercase">Estrela de hoje</span>
            <span className="block text-xs text-ink-soft">{next ? `${STARS[next].sections - done} p/ ${STARS[next].label.replace("Estrela ", "").replace(" de consideração", "")}` : "Ouro garantido!"}</span>
          </span>
          <StarIcon tier={tier} className={cn("size-14 shrink-0 drop-shadow", !tier && "opacity-40 grayscale")} />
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
