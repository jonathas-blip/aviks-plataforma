"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { CalendarCheck, Check, Coins, Gift, Loader2, Trophy, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/cn";
import { checkInToday, claimAchievements, collectWeeklyBonus, type RewardResult } from "../conquistas/actions";

type Tile = { key: string; icon: LucideIcon; label: string; hint: string; run?: () => Promise<RewardResult>; href?: string; done?: boolean };

/**
 * Atalhos sutis no bloco azul do topo: check-in de presença, bônus semanal e conquistas.
 * Ficam sempre visíveis; o pontinho dourado marca o que está pendente.
 */
export function QuickRewards({
  checkedIn,
  weekDays,
  weeklyCoins,
  claimCount,
  claimCoins,
  unlocked,
  total,
}: {
  checkedIn: boolean;
  weekDays: number;
  weeklyCoins: number;
  claimCount: number;
  claimCoins: number;
  unlocked: number;
  total: number;
}) {
  const [pending, start] = useTransition();
  const [busy, setBusy] = useState<string | null>(null);
  const [msg, setMsg] = useState<RewardResult | null>(null);

  const tiles: Tile[] = [
    checkedIn
      ? { key: "checkin", icon: Check, label: `${weekDays}/7`, hint: "Presença de hoje feita", href: "/conquistas", done: true }
      : { key: "checkin", icon: CalendarCheck, label: "Check-in", hint: "Fazer o check-in de presença de hoje", run: checkInToday },
    ...(weeklyCoins > 0 ? [{ key: "bonus", icon: Coins, label: `+${weeklyCoins}`, hint: "Coletar o bônus da semana", run: collectWeeklyBonus }] : []),
    claimCount > 0
      ? { key: "conquistas", icon: Gift, label: `+${claimCoins}`, hint: `Resgatar ${claimCount === 1 ? "1 conquista" : `${claimCount} conquistas`}`, run: claimAchievements }
      : { key: "conquistas", icon: Trophy, label: `${unlocked}/${total}`, hint: "Ver conquistas", href: "/conquistas", done: true },
  ];

  const tileClass = (done?: boolean) =>
    cn(
      "relative flex size-[4.25rem] flex-col items-center justify-center gap-0.5 rounded-xl text-white ring-1 transition-colors disabled:opacity-70",
      done ? "bg-white/5 ring-white/10 hover:bg-white/10" : "bg-white/15 ring-gold-500/50 hover:bg-white/25",
    );

  return (
    <div className="relative mt-4">
      <div className="flex flex-wrap gap-2">
        {tiles.map((t) => {
          const Icon = t.icon;
          const inner = (
            <>
              {!t.done && <span aria-hidden className="absolute top-1.5 right-1.5 size-2 animate-pulse rounded-full bg-gold-500" />}
              {busy === t.key ? <Loader2 className="size-5 animate-spin" aria-hidden /> : <Icon className={cn("size-5", t.done ? "text-white/70" : "text-gold-500")} aria-hidden />}
              <span className="text-[11px] leading-tight font-bold">{t.label}</span>
              <span className="sr-only">{t.hint}</span>
            </>
          );
          return t.href ? (
            <Link key={t.key} href={t.href} title={t.hint} className={tileClass(t.done)}>
              {inner}
            </Link>
          ) : (
            <button
              key={t.key}
              type="button"
              title={t.hint}
              disabled={pending}
              onClick={() => {
                setBusy(t.key);
                start(async () => {
                  setMsg(await t.run!());
                  setBusy(null);
                });
              }}
              className={tileClass(false)}
            >
              {inner}
            </button>
          );
        })}
      </div>
      {msg && (
        <p role="status" className={msg.ok ? "mt-2 text-xs text-white/80" : "mt-2 text-xs text-orange-300"}>
          {msg.message}
        </p>
      )}
    </div>
  );
}
