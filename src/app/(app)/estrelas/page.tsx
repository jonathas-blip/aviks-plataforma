import type { Metadata } from "next";
import Link from "next/link";
import { ChevronLeft, ChevronRight, Coins, Gift, Store } from "lucide-react";
import { getSessionContext } from "@/lib/auth";
import { getStarMonth } from "@/lib/data/estrelas";
import { getWorkoutDates } from "@/lib/data/treinos";
import { GREEN_COINS, GREEN_STAR } from "@/lib/gamificacao/treinos";
import { todaySP } from "@/lib/data/plano";
import { STARS, TIERS } from "@/lib/gamificacao/catalogo";
import { Avatar, StarIcon } from "@/components/avatar";
import { cn } from "@/lib/cn";

export const metadata: Metadata = { title: "Calendário de estrelas" };

const WEEKDAYS = ["Seg", "Ter", "Qua", "Qui", "Sex", "Sáb", "Dom"];
const MONTHS = ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"];

const shift = (month: string, n: number) => {
  const [y, m] = month.split("-").map(Number);
  const d = new Date(Date.UTC(y, m - 1 + n, 1));
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}`;
};

export default async function EstrelasPage({ searchParams }: PageProps<"/estrelas">) {
  const ctx = await getSessionContext();
  const { mes } = await searchParams;
  const requested = typeof mes === "string" && /^\d{4}-(0[1-9]|1[0-2])$/.test(mes) ? mes : null;
  const current = todaySP().slice(0, 7);
  const month = requested && requested <= current ? requested : current;
  const [data, workout] = await Promise.all([getStarMonth(ctx.userId, month), getWorkoutDates(ctx.userId, month)]);

  const [y, m] = month.split("-").map(Number);
  const offset = (new Date(Date.UTC(y, m - 1, 1)).getUTCDay() + 6) % 7;
  const monthStars = TIERS.map((t) => ({ t, n: data.days.filter((d) => d.tier === t).length }));
  const monthGreen = workout.dates.size;
  const monthCoins = monthStars.reduce((s, x) => s + x.n * STARS[x.t].coins, 0) + monthGreen * GREEN_COINS;
  const canPrev = month > data.firstMonth;
  const canNext = month < current;

  return (
    <div className="mx-auto max-w-[52rem] space-y-6">
      {/* Cabeçalho com avatar e saldo */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#0b1a2b] via-[#10243a] to-[#1d3f63] p-5 text-white shadow-xl sm:p-7">
        <div aria-hidden className="pointer-events-none absolute -top-20 -right-10 size-64 rounded-full bg-gold-500/10 blur-2xl" />
        <div className="relative flex items-center gap-4 sm:gap-6">
          <Link href="/loja" className="shrink-0 rounded-[1.6rem] ring-2 ring-gold-500/60 transition hover:ring-gold-500" aria-label="Abrir a loja e editar o avatar">
            <Avatar look={data.look} className="size-24 sm:size-32" />
          </Link>
          <div className="min-w-0">
            <p className="text-xs font-semibold tracking-[0.18em] text-gold-500 uppercase">Calendário de estrelas</p>
            <h1 className="mt-1 font-display text-2xl font-bold sm:text-3xl">Cada dia conta</h1>
            <p className="mt-2 inline-flex items-center gap-2 rounded-full bg-gold-500 px-3 py-1.5 font-display text-lg font-bold text-navy-950">
              <Coins className="size-5" aria-hidden /> {data.balance.balance} Vicoins
            </p>
            <p className="mt-1.5 text-xs text-white/70">
              {data.balance.earned} ganhas · {data.balance.spent} gastas na loja
            </p>
          </div>
        </div>
        <div className="relative mt-5 flex flex-wrap gap-2">
          <Link href="/loja" className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-white px-4 text-sm font-semibold text-navy-800 hover:bg-gold-100">
            <Store className="size-4" aria-hidden /> Lojinha do avatar
          </Link>
          <span className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-[#b42318] px-4 text-sm font-semibold text-white">
            <Gift className="size-4" aria-hidden /> Lote de Natal no ar
          </span>
        </div>
      </section>

      {/* Legenda */}
      <section className="grid grid-cols-2 gap-2 sm:grid-cols-5 sm:gap-3">
        {TIERS.map((t) => (
          <div key={t} className="flex items-center gap-3 rounded-2xl border border-line bg-surface p-3">
            <StarIcon tier={t} className="size-9 shrink-0" />
            <div className="min-w-0">
              <p className="text-sm font-bold text-navy-800 capitalize">{t}</p>
              <p className="text-xs text-ink-soft">
                {STARS[t].text} · +{STARS[t].coins}
              </p>
              <p className="text-xs font-semibold text-ink tabular-nums">{data.totals[t]} no total</p>
            </div>
          </div>
        ))}
        <Link href="/treinos" className="col-span-2 flex items-center gap-3 rounded-2xl border border-[#1f8a4c]/40 bg-[#e9f8ef] p-3 hover:border-[#1f8a4c] sm:col-span-1">
          <StarIcon tier="verde" className="size-9 shrink-0" />
          <div className="min-w-0">
            <p className="text-sm font-bold text-navy-800">Verde</p>
            <p className="text-xs text-ink-soft">1 treino · +{GREEN_COINS}</p>
            <p className="text-xs font-semibold text-ink tabular-nums">{workout.total} no total</p>
          </div>
        </Link>
      </section>

      {/* Calendário */}
      <section className="rounded-3xl border border-line bg-surface p-4 sm:p-6">
        <div className="mb-4 flex items-center justify-between">
          {canPrev ? (
            <Link href={`/estrelas?mes=${shift(month, -1)}`} className="flex size-11 items-center justify-center rounded-full hover:bg-mist" aria-label="Mês anterior">
              <ChevronLeft className="size-5 text-navy-800" />
            </Link>
          ) : (
            <span className="size-11" />
          )}
          <div className="text-center">
            <h2 className="font-display text-xl font-bold text-navy-800">
              {MONTHS[m - 1][0].toUpperCase() + MONTHS[m - 1].slice(1)} de {y}
            </h2>
            <p className="text-xs text-ink-soft">
              {monthStars.reduce((s, x) => s + x.n, 0) + monthGreen} estrelas · {monthCoins} Vicoins no mês
            </p>
          </div>
          {canNext ? (
            <Link href={`/estrelas?mes=${shift(month, 1)}`} className="flex size-11 items-center justify-center rounded-full hover:bg-mist" aria-label="Próximo mês">
              <ChevronRight className="size-5 text-navy-800" />
            </Link>
          ) : (
            <span className="size-11" />
          )}
        </div>

        <div className="grid grid-cols-7 gap-1 sm:gap-2">
          {WEEKDAYS.map((w) => (
            <p key={w} className="pb-1 text-center text-[11px] font-semibold tracking-wide text-ink-soft uppercase">
              {w}
            </p>
          ))}
          {Array.from({ length: offset }, (_, i) => (
            <span key={`v${i}`} />
          ))}
          {data.days.map((d) => {
            const isToday = d.date === data.today;
            const future = d.date > data.today;
            const green = workout.dates.has(d.date);
            return (
              <div
                key={d.date}
                title={d.tier ? `${STARS[d.tier].label}: ${d.done} de 4 seções` : future ? undefined : "Nenhuma seção concluída"}
                className={cn(
                  "flex aspect-square flex-col items-center justify-center rounded-xl border text-xs",
                  d.tier === "ouro" ? "border-gold-500 bg-gold-100" : "border-line",
                  isToday && "ring-2 ring-navy-800",
                  future && "opacity-40",
                )}
              >
                <span className={cn("font-semibold tabular-nums", isToday ? "text-navy-800" : "text-ink-soft")}>{Number(d.date.slice(8))}</span>
                {!future && (
                  <span className="relative">
                    <StarIcon tier={d.tier} className="size-6 sm:size-8" />
                    {green && <StarIcon tier="verde" title={GREEN_STAR.label} className="absolute -right-2.5 -bottom-1.5 size-4 sm:size-5" />}
                  </span>
                )}
              </div>
            );
          })}
        </div>
        <p className="mt-4 text-center text-xs text-ink-soft">
          Conclua as 4 seções do dia para ganhar a estrela de ouro e faça o check-in do treino para a estrela verde. Os Vicoins valem na lojinha do avatar.
        </p>
      </section>
    </div>
  );
}
