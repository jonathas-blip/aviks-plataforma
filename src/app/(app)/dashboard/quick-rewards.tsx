"use client";

import { useState, useTransition } from "react";
import { CalendarCheck, Coins, Gift, Loader2, type LucideIcon } from "lucide-react";
import { checkInToday, claimAchievements, collectWeeklyBonus, type RewardResult } from "../conquistas/actions";

type Tile = { key: string; icon: LucideIcon; label: string; hint: string; run: () => Promise<RewardResult> };

/**
 * Atalhos sutis no bloco azul do topo: check-in de presença, bônus semanal e recompensas de conquistas.
 * Só aparecem quando há algo para fazer, para ninguém esquecer lá no fim da tela.
 */
export function QuickRewards({ checkIn, weeklyCoins, claimCount, claimCoins }: { checkIn: boolean; weeklyCoins: number; claimCount: number; claimCoins: number }) {
  const [pending, start] = useTransition();
  const [busy, setBusy] = useState<string | null>(null);
  const [msg, setMsg] = useState<RewardResult | null>(null);

  const tiles: Tile[] = [
    ...(checkIn ? [{ key: "checkin", icon: CalendarCheck, label: "Check-in", hint: "Presença de hoje", run: checkInToday }] : []),
    ...(weeklyCoins > 0 ? [{ key: "bonus", icon: Coins, label: `+${weeklyCoins}`, hint: "Bônus da semana", run: collectWeeklyBonus }] : []),
    ...(claimCount > 0 ? [{ key: "conquistas", icon: Gift, label: `+${claimCoins}`, hint: claimCount === 1 ? "1 conquista" : `${claimCount} conquistas`, run: claimAchievements }] : []),
  ];
  if (!tiles.length && !msg) return null;

  return (
    <div className="relative mt-4">
      {tiles.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {tiles.map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.key}
                type="button"
                disabled={pending}
                onClick={() => {
                  setBusy(t.key);
                  start(async () => {
                    setMsg(await t.run());
                    setBusy(null);
                  });
                }}
                title={t.hint}
                className="relative flex size-[4.25rem] flex-col items-center justify-center gap-0.5 rounded-xl bg-white/10 text-white ring-1 ring-white/15 transition-colors hover:bg-white/20 disabled:opacity-70"
              >
                <span aria-hidden className="absolute top-1.5 right-1.5 size-2 animate-pulse rounded-full bg-gold-500" />
                {busy === t.key ? <Loader2 className="size-5 animate-spin" aria-hidden /> : <Icon className="size-5 text-gold-500" aria-hidden />}
                <span className="text-[11px] font-bold leading-tight">{t.label}</span>
                <span className="sr-only">{t.hint}</span>
              </button>
            );
          })}
        </div>
      )}
      {msg && (
        <p role="status" className={msg.ok ? "mt-2 text-xs text-white/80" : "mt-2 text-xs text-orange-300"}>
          {msg.message}
        </p>
      )}
    </div>
  );
}
