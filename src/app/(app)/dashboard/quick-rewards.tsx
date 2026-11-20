"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { ArrowRight, CalendarCheck, Check, Coins, Gift, Loader2, Trophy, X } from "lucide-react";
import { cn } from "@/lib/cn";
import { checkInToday, claimAchievements, collectWeeklyBonus, type RewardResult } from "../conquistas/actions";

const WEEKDAYS = ["S", "T", "Q", "Q", "S", "S", "D"];

type Day = { date: string; checked: boolean; isToday: boolean; future: boolean; missed: boolean };
type Goal = { label: string; hint: string; value: number; goal: number; progress: number; coins: number };

/**
 * Dois painéis no bloco azul do topo, para ninguém esquecer:
 * presença da semana (dias + check-in + bônus) e conquistas (progresso + coleta).
 */
export function QuickRewards({
  days,
  checkedIn,
  weeklyCoins,
  claimCount,
  claimCoins,
  unlocked,
  total,
  nextGoal,
  monthCount,
  giftAvailable,
}: {
  days: Day[];
  checkedIn: boolean;
  weeklyCoins: number;
  claimCount: number;
  claimCoins: number;
  unlocked: number;
  total: number;
  nextGoal: Goal | null;
  monthCount: number;
  giftAvailable: boolean;
}) {
  const [pending, start] = useTransition();
  const [busy, setBusy] = useState<string | null>(null);
  const [msg, setMsg] = useState<{ panel: string; r: RewardResult } | null>(null);
  const run = (key: string, panel: string, fn: () => Promise<RewardResult>) => {
    setBusy(key);
    start(async () => {
      setMsg({ panel, r: await fn() });
      setBusy(null);
    });
  };
  const doneDays = days.filter((d) => d.checked).length;

  const btn = "flex min-h-12 w-full items-center justify-center gap-2 rounded-xl px-4 text-sm font-bold shadow transition-transform hover:scale-[1.01] active:scale-[0.99] disabled:opacity-70";
  const msgFor = (panel: string) =>
    msg?.panel === panel ? (
      <p role="status" className={cn("mt-2 text-xs", msg.r.ok ? "text-white/85" : "text-orange-300")}>
        {msg.r.message}
      </p>
    ) : null;

  return (
    <div className="relative mt-5 grid gap-3 sm:grid-cols-2">
      {/* Presença da semana */}
      <section className="rounded-2xl bg-white/[0.08] p-4 ring-1 ring-white/15">
        <div className="flex items-center justify-between gap-2">
          <p className="flex items-center gap-2 text-sm font-bold">
            <CalendarCheck className="size-4 text-gold-500" aria-hidden /> Presença da semana
          </p>
          <span className="text-xs text-white/70">{doneDays}/7 dias</span>
        </div>
        <div className="mt-3 flex justify-between gap-1">
          {days.map((d, i) => (
            <div key={d.date} className="flex flex-1 flex-col items-center gap-1">
              <span className={cn("text-[10px] font-semibold", d.isToday ? "text-gold-500" : "text-white/60")}>{WEEKDAYS[i]}</span>
              <span
                className={cn(
                  "flex size-8 items-center justify-center rounded-full text-[11px] font-bold",
                  d.checked ? "bg-gold-500 text-navy-950" : d.missed ? "bg-white/10 text-white/40" : "bg-white/10 text-white/70",
                  d.isToday && !d.checked && "ring-2 ring-gold-500",
                )}
              >
                {d.checked ? <Check className="size-4" aria-hidden /> : d.missed ? <X className="size-3.5" aria-hidden /> : Number(d.date.slice(8))}
              </span>
            </div>
          ))}
        </div>
        <div className="mt-3 flex items-center gap-2 text-[11px] text-white/75">
          <Gift className="size-3.5 shrink-0 text-gold-500" aria-hidden />
          <span className="shrink-0">Presente do mês</span>
          <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/10">
            <span className="block h-full rounded-full bg-gold-500" style={{ width: `${Math.min(100, Math.round((monthCount / 23) * 100))}%` }} />
          </span>
          <span className="shrink-0 font-semibold">{Math.min(monthCount, 23)}/23</span>
        </div>        <div className="mt-3 space-y-2">
          {checkedIn ? (
            <p className="flex min-h-12 items-center justify-center gap-2 rounded-xl bg-white/10 text-sm font-semibold text-white">
              <Check className="size-4 text-gold-500" aria-hidden /> Presença de hoje registrada
            </p>
          ) : (
            <button type="button" disabled={pending} onClick={() => run("checkin", "presenca", checkInToday)} className={cn(btn, "bg-gold-500 text-navy-950")}>
              {busy === "checkin" ? <Loader2 className="size-5 animate-spin" aria-hidden /> : <CalendarCheck className="size-5" aria-hidden />}
              Fazer check-in de hoje
            </button>
          )}
          {giftAvailable && (
            <Link href="/loja" className={cn(btn, "bg-[#1f8a4c] text-white")}>
              <Gift className="size-5" aria-hidden /> Escolher meu presente do mês
            </Link>
          )}
          {weeklyCoins > 0 && (
            <button type="button" disabled={pending} onClick={() => run("bonus", "presenca", collectWeeklyBonus)} className={cn(btn, "bg-white text-navy-900")}>
              {busy === "bonus" ? <Loader2 className="size-5 animate-spin" aria-hidden /> : <Coins className="size-5 text-gold-600" aria-hidden />}
              Coletar bônus da semana · +{weeklyCoins}
            </button>
          )}
        </div>
        {msgFor("presenca")}
      </section>

      {/* Conquistas */}
      <section className="flex flex-col rounded-2xl bg-white/[0.08] p-4 ring-1 ring-white/15">
        <div className="flex items-center justify-between gap-2">
          <p className="flex items-center gap-2 text-sm font-bold">
            <Trophy className="size-4 text-gold-500" aria-hidden /> Conquistas
          </p>
          <span className="text-xs text-white/70">
            {unlocked}/{total}
          </span>
        </div>
        <div className="mt-2 h-2 overflow-hidden rounded-full bg-white/10">
          <div className="h-full rounded-full bg-gradient-to-r from-gold-600 to-gold-500" style={{ width: `${total ? Math.round((unlocked / total) * 100) : 0}%` }} />
        </div>
        {nextGoal && (
          <div className="mt-3 rounded-xl bg-white/[0.06] p-3">
            <p className="flex items-center justify-between gap-2 text-sm font-semibold">
              <span className="truncate">Próxima: {nextGoal.label}</span>
              <span className="shrink-0 text-xs font-bold text-gold-500">+{nextGoal.coins}</span>
            </p>
            <p className="mt-0.5 truncate text-xs text-white/65">
              {nextGoal.hint} · {Math.min(nextGoal.value, nextGoal.goal)}/{nextGoal.goal}
            </p>
            <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-white/10">
              <div className="h-full rounded-full bg-gold-500" style={{ width: `${Math.round(nextGoal.progress * 100)}%` }} />
            </div>
          </div>
        )}
        <div className="mt-auto pt-3">
          {claimCount > 0 ? (
            <button type="button" disabled={pending} onClick={() => run("claim", "conquistas", claimAchievements)} className={cn(btn, "bg-gold-500 text-navy-950")}>
              {busy === "claim" ? <Loader2 className="size-5 animate-spin" aria-hidden /> : <Gift className="size-5" aria-hidden />}
              Coletar {claimCount === 1 ? "1 conquista" : `${claimCount} conquistas`} · +{claimCoins} Vicoins
            </button>
          ) : (
            <Link href="/conquistas" className="flex min-h-12 items-center justify-center gap-2 rounded-xl bg-white/10 text-sm font-semibold text-white hover:bg-white/15">
              Ver todas as conquistas <ArrowRight className="size-4" aria-hidden />
            </Link>
          )}
        </div>
        {msgFor("conquistas")}
      </section>
    </div>
  );
}
