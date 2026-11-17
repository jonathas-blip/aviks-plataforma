"use client";

import { useState, useTransition } from "react";
import { CalendarCheck, Coins, Gift, Loader2 } from "lucide-react";
import { cn } from "@/lib/cn";
import { checkInToday, claimAchievements, collectWeeklyBonus, type RewardResult } from "./actions";

function useAction() {
  const [pending, start] = useTransition();
  const [result, setResult] = useState<RewardResult | null>(null);
  return { pending, result, run: (fn: () => Promise<RewardResult>) => start(async () => setResult(await fn())) };
}

function Msg({ result, dark }: { result: RewardResult | null; dark?: boolean }) {
  if (!result) return null;
  return (
    <p
      role="status"
      className={cn(
        "mt-3 rounded-xl px-3 py-2 text-sm font-semibold",
        dark ? (result.ok ? "bg-white/15 text-white" : "bg-danger/90 text-white") : result.ok ? "bg-gold-100 text-navy-800" : "bg-danger/10 text-danger",
      )}
    >
      {result.message}
    </p>
  );
}

/** Botão de resgatar os Vicoins das conquistas atingidas. */
export function ClaimButton({ count, coins }: { count: number; coins: number }) {
  const { pending, result, run } = useAction();
  if (count === 0 && !result) return null;
  return (
    <div>
      {count > 0 && (
        <button
          type="button"
          onClick={() => run(claimAchievements)}
          disabled={pending}
          className="flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl bg-gold-500 px-4 text-sm font-bold text-navy-950 shadow transition-transform hover:scale-[1.01] disabled:opacity-70 sm:w-auto"
        >
          {pending ? <Loader2 className="size-5 animate-spin" aria-hidden /> : <Gift className="size-5" aria-hidden />}
          Resgatar {count === 1 ? "1 conquista" : `${count} conquistas`} · +{coins} Vicoins
        </button>
      )}
      <Msg result={result} />
    </div>
  );
}

/** Check-in diário de presença e coleta do bônus semanal. */
export function PresenceButtons({ todayChecked, pendingCoins }: { todayChecked: boolean; pendingCoins: number }) {
  const { pending, result, run } = useAction();
  return (
    <div>
      <div className="flex flex-wrap gap-2">
        {!todayChecked && (
          <button
            type="button"
            onClick={() => run(checkInToday)}
            disabled={pending}
            className="flex min-h-12 flex-1 items-center justify-center gap-2 rounded-2xl bg-white px-4 text-sm font-bold text-[#4b2fa0] shadow transition-transform hover:scale-[1.01] disabled:opacity-70"
          >
            {pending ? <Loader2 className="size-5 animate-spin" aria-hidden /> : <CalendarCheck className="size-5" aria-hidden />}
            Fazer check-in de hoje
          </button>
        )}
        {pendingCoins > 0 && (
          <button
            type="button"
            onClick={() => run(collectWeeklyBonus)}
            disabled={pending}
            className="flex min-h-12 flex-1 items-center justify-center gap-2 rounded-2xl bg-gold-500 px-4 text-sm font-bold text-navy-950 shadow transition-transform hover:scale-[1.01] disabled:opacity-70"
          >
            {pending ? <Loader2 className="size-5 animate-spin" aria-hidden /> : <Coins className="size-5" aria-hidden />}
            Coletar bônus · +{pendingCoins} Vicoins
          </button>
        )}
      </div>
      <Msg result={result} dark />
    </div>
  );
}
