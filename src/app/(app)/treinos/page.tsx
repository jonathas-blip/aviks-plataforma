import type { Metadata } from "next";
import Link from "next/link";
import { ChevronLeft, ChevronRight, Coins, Dumbbell, Flame, Repeat, Store, Trophy } from "lucide-react";
import { getSessionContext } from "@/lib/auth";
import { todaySP } from "@/lib/data/plano";
import { getWorkouts } from "@/lib/data/treinos";
import { GREEN_COINS, sportBySlug } from "@/lib/gamificacao/treinos";
import { kitBySlug } from "@/lib/gamificacao/catalogo";
import { Avatar, StarIcon } from "@/components/avatar";
import { cn } from "@/lib/cn";
import { CheckInButton, SportPicker } from "./workout-controls";

export const metadata: Metadata = { title: "Treinos" };

const WEEK_SHORT = ["S", "T", "Q", "Q", "S", "S", "D"];
const WEEKDAYS = ["Seg", "Ter", "Qua", "Qui", "Sex", "Sáb", "Dom"];
const MONTHS = ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"];

const shift = (month: string, n: number) => {
  const [y, m] = month.split("-").map(Number);
  const d = new Date(Date.UTC(y, m - 1 + n, 1));
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}`;
};

export default async function TreinosPage({ searchParams }: PageProps<"/treinos">) {
  const ctx = await getSessionContext();
  const { mes } = await searchParams;
  const current = todaySP().slice(0, 7);
  const requested = typeof mes === "string" && /^\d{4}-(0[1-9]|1[0-2])$/.test(mes) ? mes : null;
  const month = requested && requested <= current ? requested : current;
  const data = await getWorkouts(ctx.userId, month);

  const sport = sportBySlug(data.profile?.sport);
  const sports = (data.profile?.sports ?? []).map((x) => sportBySlug(x)).filter((x) => !!x);
  const todaySport = sportBySlug(data.todaySport);
  const freeKit = kitBySlug(data.profile?.freeKit);
  const [y, m] = month.split("-").map(Number);
  const offset = (new Date(Date.UTC(y, m - 1, 1)).getUTCDay() + 6) % 7;
  const weekDone = data.week.filter((d) => d.sport).length;
  const canPrev = month > data.firstMonth;
  const canNext = month < current;

  return (
    <div className="mx-auto max-w-[52rem] space-y-6">
      {/* Cabeçalho: Vicks, modalidade e check-in */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#0f5132] via-[#1f8a4c] to-[#3fb37a] p-5 text-white shadow-xl sm:p-7">
        <div aria-hidden className="pointer-events-none absolute -top-20 -right-16 size-64 rounded-full bg-white/10 blur-2xl" />
        <div className="relative flex items-center gap-4">
          <Avatar look={data.look} className="size-28 shrink-0 rounded-2xl ring-2 ring-white/40 sm:size-32" title="Seu Vicks pronto para treinar" />
          <div className="min-w-0">
            <p className="text-xs font-semibold tracking-[0.18em] text-white/80 uppercase">Treinos</p>
            <h1 className="mt-1 font-display text-2xl leading-tight font-bold sm:text-3xl">
              {sports.length > 0 ? (
                <>
                  <span aria-hidden>{sports.map((x) => x.emoji).join(" ")}</span> {sports.length === 1 ? sports[0].nome : `${sports.length} esportes`}
                </>
              ) : (
                "Qual é o seu esporte?"
              )}
            </h1>
            <p className="mt-1.5 text-sm text-white/80">
              Não precisa marcar tempo: treinou, fez check-in, ganhou uma estrela verde.
            </p>
          </div>
        </div>

        <div className="relative mt-5 grid grid-cols-3 gap-2 sm:gap-3">
          <Pill icon={Flame} value={`${data.streak}`} label={data.streak === 1 ? "dia seguido" : "dias seguidos"} />
          <Pill icon={Dumbbell} value={`${weekDone}/7`} label="treinos na semana" />
          <Pill icon={Trophy} value={`${data.total}`} label={data.total === 1 ? "treino no total" : "treinos no total"} />
        </div>

        {/* Semana */}
        <div className="relative mt-4 flex items-center justify-between gap-1 rounded-2xl bg-white/10 px-2 py-3 sm:px-4">
          {data.week.map((d, i) => (
            <div key={d.date} className="flex flex-1 flex-col items-center gap-1.5">
              <span className={cn("text-[11px] font-semibold", d.isToday ? "text-white" : "text-white/70")}>{WEEK_SHORT[i]}</span>
              <span
                className={cn(
                  "flex size-9 items-center justify-center rounded-full text-xs font-bold",
                  d.sport ? "bg-white/25" : d.future ? "bg-white/5 text-white/40" : "bg-white/10 text-white/70",
                  d.isToday && "ring-2 ring-white",
                )}
                title={d.sport ? `Treino: ${sportBySlug(d.sport)?.nome ?? d.sport}` : undefined}
              >
                {d.sport ? <StarIcon tier="verde" className="size-7" /> : Number(d.date.slice(8))}
              </span>
            </div>
          ))}
        </div>

        {sport && (
          <div className="relative mt-5">
            <CheckInButton done={!!todaySport} sports={data.profile?.sports ?? []} doneSport={todaySport?.slug} />
          </div>
        )}
      </section>

      {/* Escolha da modalidade */}
      {!sport ? (
        <section className="rounded-2xl border border-line bg-surface p-4 shadow-sm sm:p-5">
          <h2 className="mb-3 font-display text-lg font-bold text-navy-800">Quais esportes você pratica?</h2>
          <SportPicker selected={[]} firstTime />
        </section>
      ) : (
        <details className="group rounded-2xl border border-line bg-surface shadow-sm">
          <summary className="flex min-h-14 cursor-pointer list-none items-center gap-2 px-4 font-semibold text-navy-800 sm:px-5 [&::-webkit-details-marker]:hidden">
            <Repeat className="size-5 text-[#1f8a4c]" aria-hidden /> Meus esportes
            <ChevronRight className="ml-auto size-5 text-ink-soft transition-transform group-open:rotate-90" aria-hidden />
          </summary>
          <div className="border-t border-line p-4 sm:p-5">
            {freeKit && (
              <p className="mb-3 text-sm text-ink-soft">
                Seu presente de boas-vindas foi o <strong className="text-navy-800">{freeKit.nome}</strong>. Os kits das outras modalidades estão na loja.
              </p>
            )}
            <SportPicker selected={data.profile?.sports ?? []} firstTime={false} />
          </div>
        </details>
      )}

      {/* Calendário do mês */}
      <section className="rounded-2xl border border-line bg-surface p-4 shadow-sm sm:p-5">
        <div className="flex items-center justify-between gap-2">
          {canPrev ? (
            <Link href={`/treinos?mes=${shift(month, -1)}`} className="flex size-11 items-center justify-center rounded-full hover:bg-mist" aria-label="Mês anterior">
              <ChevronLeft className="size-5" aria-hidden />
            </Link>
          ) : (
            <span className="size-11" />
          )}
          <div className="text-center">
            <h2 className="font-display text-lg font-bold text-navy-800">
              {MONTHS[m - 1][0].toUpperCase() + MONTHS[m - 1].slice(1)} de {y}
            </h2>
            <p className="text-xs text-ink-soft">
              {data.monthCount} {data.monthCount === 1 ? "treino" : "treinos"} · {data.monthCount * GREEN_COINS} Vicoins no mês
            </p>
          </div>
          {canNext ? (
            <Link href={`/treinos?mes=${shift(month, 1)}`} className="flex size-11 items-center justify-center rounded-full hover:bg-mist" aria-label="Próximo mês">
              <ChevronRight className="size-5" aria-hidden />
            </Link>
          ) : (
            <span className="size-11" />
          )}
        </div>
        <div className="mt-3 grid grid-cols-7 gap-1 text-center text-[11px] font-semibold text-ink-soft">
          {WEEKDAYS.map((w) => (
            <span key={w}>{w}</span>
          ))}
        </div>
        <ol className="mt-1 grid grid-cols-7 gap-1">
          {Array.from({ length: offset }, (_, i) => (
            <li key={`v${i}`} aria-hidden />
          ))}
          {data.days.map((d) => {
            const s = sportBySlug(d.sport);
            return (
              <li
                key={d.date}
                className={cn(
                  "flex aspect-square flex-col items-center justify-center rounded-xl text-xs",
                  s ? "bg-[#e9f8ef]" : d.future ? "text-ink-soft/40" : "bg-mist text-ink-soft",
                  d.isToday && "ring-2 ring-[#1f8a4c]",
                )}
                title={s ? `${Number(d.date.slice(8))}: ${s.nome}` : undefined}
              >
                <span className="font-semibold">{Number(d.date.slice(8))}</span>
                {s && <StarIcon tier="verde" className="size-5" />}
              </li>
            );
          })}
        </ol>
      </section>

      {/* Saldo e loja */}
      <Link href="/loja" className="flex items-center gap-4 rounded-2xl border border-line bg-surface p-4 transition-shadow hover:shadow-lg sm:p-5">
        <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-[#e9f8ef] text-[#1f8a4c]">
          <Store className="size-6" aria-hidden />
        </span>
        <div className="min-w-0 flex-1">
          <p className="font-display font-bold text-navy-800">Kits esportivos na loja</p>
          <p className="text-sm text-ink-soft">Futebol, luta, natação, vôlei, beach tennis e mais — troque suas estrelas.</p>
        </div>
        <span className="flex shrink-0 items-center gap-1 text-sm font-bold text-gold-600">
          <Coins className="size-4" aria-hidden /> {data.balance.balance}
        </span>
      </Link>
    </div>
  );
}

function Pill({ icon: Icon, value, label }: { icon: typeof Flame; value: string; label: string }) {
  return (
    <div className="rounded-2xl bg-white/10 px-3 py-3 ring-1 ring-white/15">
      <Icon className="size-5 text-white/90" aria-hidden />
      <p className="mt-1 font-display text-lg leading-tight font-bold tabular-nums sm:text-xl">{value}</p>
      <p className="text-[11px] leading-tight text-white/75 sm:text-xs">{label}</p>
    </div>
  );
}
