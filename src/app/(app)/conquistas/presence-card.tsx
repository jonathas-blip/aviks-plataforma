import { CalendarCheck, Check, Flame, X } from "lucide-react";
import { cn } from "@/lib/cn";
import { weeklyBonusFor } from "@/lib/gamificacao/conquistas";
import type { getPresence } from "@/lib/data/conquistas";
import { PresenceButtons } from "./reward-controls";

const WEEKDAYS = ["S", "T", "Q", "Q", "S", "S", "D"];

/** Cartão de presença da semana: check-in diário e bônus semanal progressivo. */
export function PresenceCard({ p }: { p: Awaited<ReturnType<typeof getPresence>> }) {
  const done = p.days.filter((d) => d.checked).length;
  const pendingCoins = p.pending.reduce((s, w) => s + w.coins, 0);
  const next = [1, 2, 3, 4, 5, 6, 7].map((n) => weeklyBonusFor(n));
  return (
    <section className="overflow-hidden rounded-2xl bg-gradient-to-br from-[#2a1a63] via-[#4b2fa0] to-[#7b5ce0] p-4 text-white shadow-md sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="flex items-center gap-1.5 text-xs font-semibold tracking-[0.16em] text-white/80 uppercase">
            <CalendarCheck className="size-4" aria-hidden /> Presença da semana
          </p>
          <p className="mt-1 font-display text-lg leading-tight font-bold">
            {pendingCoins > 0
              ? "Semana perfeita! Seu bônus está pronto."
              : p.brokeThisWeek
                ? "Esta semana teve falta — recomece na segunda."
                : `${done}/7 dias · bônus de ${p.thisWeekBonus} Vicoins no domingo`}
          </p>
        </div>
        <span className="flex shrink-0 items-center gap-1 rounded-full bg-white/15 px-2.5 py-1 text-xs font-semibold" title="Semanas perfeitas seguidas">
          <Flame className="size-3.5" aria-hidden /> {p.ladder}
        </span>
      </div>

      <div className="mt-3 flex items-center justify-between gap-1 rounded-xl bg-white/10 px-2 py-2">
        {p.days.map((d, i) => (
          <div key={d.date} className="flex flex-1 flex-col items-center gap-1">
            <span className={cn("text-[10px] font-semibold", d.isToday ? "text-white" : "text-white/70")}>{WEEKDAYS[i]}</span>
            <span
              className={cn(
                "flex size-7 items-center justify-center rounded-full text-[11px] font-bold",
                d.checked ? "bg-white text-[#4b2fa0]" : d.missed ? "bg-danger/70 text-white" : "bg-white/10 text-white/60",
                d.isToday && "ring-2 ring-white",
              )}
            >
              {d.checked ? <Check className="size-4" aria-hidden /> : d.missed ? <X className="size-4" aria-hidden /> : Number(d.date.slice(8))}
            </span>
          </div>
        ))}
      </div>

      <p className="mt-2 text-xs text-white/75">
        Faça check-in todos os dias. Semana sem falta = bônus. Semanas seguidas aumentam o prêmio: {next.slice(0, 4).join(" → ")}… até {next[6]} Vicoins.
      </p>

      {(!p.todayChecked || pendingCoins > 0) && (
        <div className="mt-3">
          <PresenceButtons todayChecked={p.todayChecked} pendingCoins={pendingCoins} />
        </div>
      )}
    </section>
  );
}
