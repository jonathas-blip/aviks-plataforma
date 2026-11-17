import type { Metadata } from "next";
import { Check, Coins, Lock, Trophy } from "lucide-react";
import { getSessionContext } from "@/lib/auth";
import { getAchievements, getPresence } from "@/lib/data/conquistas";
import { FAMILIES, type EvaluatedAchievement } from "@/lib/gamificacao/conquistas";
import { cn } from "@/lib/cn";
import { ClaimButton } from "./reward-controls";
import { PresenceCard } from "./presence-card";

export const metadata: Metadata = { title: "Conquistas" };

export default async function ConquistasPage() {
  const ctx = await getSessionContext();
  const [list, presence] = await Promise.all([getAchievements(ctx.userId), getPresence(ctx.userId)]);
  const claimable = list.filter((a) => a.claimable);
  const unlocked = list.filter((a) => a.unlocked).length;
  const earned = list.filter((a) => a.claimed).reduce((s, a) => s + a.coins, 0);

  return (
    <div className="mx-auto max-w-[52rem] space-y-6">
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#0b1a2b] via-[#10243a] to-[#1d3f63] p-5 text-white shadow-xl sm:p-7">
        <div aria-hidden className="pointer-events-none absolute -top-20 -right-12 size-64 rounded-full bg-gold-500/10 blur-2xl" />
        <div className="relative flex items-center gap-4">
          <span className="flex size-14 shrink-0 items-center justify-center rounded-2xl bg-gold-500 text-navy-950 shadow-lg">
            <Trophy className="size-8" aria-hidden />
          </span>
          <div className="min-w-0">
            <p className="text-xs font-semibold tracking-[0.18em] text-gold-500 uppercase">Conquistas</p>
            <h1 className="mt-1 font-display text-2xl font-bold sm:text-3xl">
              {unlocked} de {list.length} conquistadas
            </h1>
            <p className="mt-1 flex items-center gap-1.5 text-sm text-white/75">
              <Coins className="size-4 text-gold-500" aria-hidden /> {earned} Vicoins já resgatados
            </p>
          </div>
        </div>
        <div className="relative mt-4 h-2.5 overflow-hidden rounded-full bg-white/10">
          <div className="h-full rounded-full bg-gradient-to-r from-gold-600 to-gold-500" style={{ width: `${Math.round((unlocked / list.length) * 100)}%` }} />
        </div>
        <p className="relative mt-3 text-sm text-white/75">Cada conquista vale Vicoins para a loja. Quanto mais você avança, maiores ficam os prêmios.</p>
        {claimable.length > 0 && (
          <div className="relative mt-4">
            <ClaimButton count={claimable.length} coins={claimable.reduce((s, a) => s + a.coins, 0)} />
          </div>
        )}
      </section>

      <PresenceCard p={presence} />

      {FAMILIES.map((f) => {
        const items = list.filter((a) => a.family === f.id);
        if (!items.length) return null;
        return (
          <section key={f.id}>
            <h2 className="mb-3 flex items-center gap-2 font-display text-lg font-bold text-navy-800">
              <span aria-hidden>{f.icone}</span> {f.nome}
              <span className="ml-auto text-xs font-semibold text-ink-soft">
                {items.filter((a) => a.unlocked).length}/{items.length}
              </span>
            </h2>
            <ul className="grid grid-cols-2 gap-2 sm:grid-cols-4 sm:gap-3">
              {items.map((a) => (
                <Badge key={a.id} a={a} color={f.cor} icon={f.icone} />
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}

function Badge({ a, color, icon }: { a: EvaluatedAchievement; color: string; icon: string }) {
  return (
    <li
      title={a.hint}
      className={cn(
        "relative flex flex-col items-center gap-2 rounded-2xl border p-3 text-center",
        a.claimable ? "border-gold-500 bg-gold-100 shadow-md" : a.unlocked ? "border-gold-500/40 bg-gradient-to-b from-gold-100/70 to-white" : "border-line bg-surface",
      )}
    >
      <span
        className={cn("relative flex size-12 items-center justify-center rounded-full text-2xl shadow-sm", !a.unlocked && "grayscale opacity-50")}
        style={{ background: a.unlocked ? color : "#e8e3d9" }}
      >
        <span aria-hidden>{icon}</span>
        <span className="absolute -right-1 -bottom-1 flex size-5 items-center justify-center rounded-full bg-white shadow">
          {a.claimed ? <Check className="size-3 text-success" aria-label="Resgatada" /> : a.unlocked ? <Coins className="size-3 text-gold-600" aria-hidden /> : <Lock className="size-3 text-ink-soft" aria-hidden />}
        </span>
      </span>
      <span className={cn("text-xs leading-tight font-bold", a.unlocked ? "text-navy-800" : "text-ink-soft")}>{a.label}</span>
      <span className="text-[11px] leading-tight text-ink-soft">{a.hint}</span>
      {!a.unlocked && (
        <span className="mt-auto block h-1.5 w-full overflow-hidden rounded-full bg-mist">
          <span className="block h-full rounded-full" style={{ width: `${Math.round(a.progress * 100)}%`, background: color }} />
        </span>
      )}
      <span className={cn("rounded-full px-2 py-0.5 text-[11px] font-bold", a.claimed ? "bg-success/10 text-success" : "bg-gold-500/15 text-gold-600")}>
        {a.claimed ? `+${a.coins} recebidos` : `+${a.coins} Vicoins`}
      </span>
    </li>
  );
}
