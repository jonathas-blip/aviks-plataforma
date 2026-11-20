import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import {
  ArrowRight,
  Award,
  BookMarked,
  BookOpen,
  CheckCircle2,
  Clock,
  Dumbbell,
  Flame,
  GraduationCap,
  Languages,
  Medal,
  Newspaper,
  PartyPopper,
  RotateCcw,
  Settings2,
  Sparkles,
  Star,
  Trophy,
  type LucideIcon,
} from "lucide-react";
import { firstName, getSessionContext } from "@/lib/auth";
import { BONUS_FULL_DAY, POINTS_PER_SECTION, addDays, formatLongDate, getStudyPlan, getStudyStats, getToday, type Area, type TodayItem } from "@/lib/data/plano";
import { withUser } from "@/lib/db";
import { type Missed, type MissedArea } from "@/lib/vicks-recados";
import { getReading } from "@/lib/data/leitura";
import { ROUTINE } from "@/lib/rotina";
import { cn } from "@/lib/cn";
import { getStarSummary } from "@/lib/data/estrelas";
import { getWorkoutSummary } from "@/lib/data/treinos";
import { getAchievements, getPresence } from "@/lib/data/conquistas";
import { GREEN_COINS, sportBySlug } from "@/lib/gamificacao/treinos";
import { CheckInButton } from "../treinos/workout-controls";
import { STARS, tierFor } from "@/lib/gamificacao/catalogo";
import { Avatar, StarIcon } from "@/components/avatar";
import { VicksBubble } from "@/components/vicks-bubble";
import { ReadingDoneButton } from "./reading-done-button";
import { QuickRewards } from "./quick-rewards";

export const metadata: Metadata = { title: "Rotina de hoje" };

type CardArea = Area | "leitura";
type CardItem = Omit<TodayItem, "area"> & { area: CardArea; credit?: string };

/** Banner da Leitura Diária: Long Room, Trinity College Dublin (Wikimedia Commons). */
const LIBRARY_IMAGE = {
  url: "https://upload.wikimedia.org/wikipedia/commons/thumb/4/4b/Long_Room_Interior%2C_Trinity_College_Dublin%2C_Ireland_-_Diliff.jpg/1280px-Long_Room_Interior%2C_Trinity_College_Dublin%2C_Ireland_-_Diliff.jpg",
  credit: "Foto: Diliff · CC BY-SA 4.0 · Wikimedia Commons",
};

const THEME: Record<CardArea, { icon: LucideIcon; gradient: string; badge: string; ring: string }> = {
  leitura: { icon: BookMarked, gradient: "from-[#7c2d12] via-[#c2410c] to-[#fb923c]", badge: "bg-[#c2410c] text-white", ring: "ring-[#c2410c]/20" },
  financeiro: { icon: GraduationCap, gradient: "from-[#10243a] via-[#183653] to-[#2b5a85]", badge: "bg-navy-800 text-gold-500", ring: "ring-navy-800/15" },
  news: { icon: Newspaper, gradient: "from-[#8a6a2f] via-[#c5a15b] to-[#e5d8c1]", badge: "bg-gold-500 text-navy-950", ring: "ring-gold-500/25" },
  espiritualidade: { icon: BookOpen, gradient: "from-[#4a1420] via-[#7a2232] to-[#b0565f]", badge: "bg-wine text-white", ring: "ring-wine/20" },
  idiomas: { icon: Languages, gradient: "from-[#1d4632] via-[#2f6b4f] to-[#5f9e7e]", badge: "bg-[#2f6b4f] text-white", ring: "ring-[#2f6b4f]/20" },
};

const EMPTY: Record<CardArea, string> = {
  leitura: "Cadastre o livro que você está lendo e defina sua meta de páginas por dia.",
  financeiro: "As próximas aulas do Curso de Formação de CFO aparecem aqui assim que forem publicadas.",
  news: "Não há edição nova disponível hoje. A próxima aparece aqui automaticamente.",
  espiritualidade: "O próximo capítulo do Caderno de Formação Bíblica aparece aqui automaticamente.",
  idiomas: "A próxima aula de inglês aparece aqui automaticamente.",
};

const WEEKDAYS = ["S", "T", "Q", "Q", "S", "S", "D"];

const fmtMinutes = (m: number) => (m >= 60 ? `${Math.floor(m / 60)}h${m % 60 ? ` ${m % 60}min` : ""}` : `${m} min`);

export default async function DashboardPage() {
  const ctx = await getSessionContext();
  const plan = await getStudyPlan(ctx.userId);
  if (!plan) redirect("/plano");

  const { date, items } = await getToday(ctx.userId, plan);
  const stats = await getStudyStats(ctx.userId);
  const stars = await getStarSummary(ctx.userId);
  const workout = await getWorkoutSummary(ctx.userId);
  const [achievements, presence] = await Promise.all([getAchievements(ctx.userId), getPresence(ctx.userId)]);
  const claimable = achievements.filter((a) => a.claimable);
  const nextGoals = achievements.filter((a) => !a.unlocked).sort((a, b) => b.progress - a.progress).slice(0, 3);
  const sport = sportBySlug(workout.sport);
  // A leitura entra na rotina quando está no plano ou quando já há um livro em andamento.
  const readingAll = await getReading(ctx.userId);
  const reading = plan.leitura > 0 || readingAll.current ? readingAll : null;

  // Leitura e esporte contam como seções do dia, ao lado das 4 de estudo.
  const book = reading?.current ?? null;
  const readingItem: CardItem | null = reading
    ? {
        area: "leitura",
        minutes: plan.leitura || 15,
        contentId: null,
        completed: !!book && reading.todayPages >= book.daily_goal,
        kicker: book ? (book.author ?? "Leitura diária") : null,
        title: book?.title ?? null,
        subtitle: book ? `${reading.todayPages} de ${book.daily_goal} páginas hoje` : null,
        href: "/leitura",
        readingMinutes: null,
        repeated: false,
        image: LIBRARY_IMAGE.url,
        credit: LIBRARY_IMAGE.credit,
      }
    : null;
  const active: CardItem[] = [...items.filter((i) => i.minutes > 0), ...(readingItem ? [readingItem] : [])];
  const sportOn = plan.esporte > 0;
  const sportDone = sportOn && !!workout.todaySport;
  const total = active.length + (sportOn ? 1 : 0);
  const done = active.filter((i) => i.completed).length + (sportDone ? 1 : 0);
  const remaining = active.filter((i) => !i.completed).reduce((s, i) => s + i.minutes, 0) + (sportOn && !sportDone ? plan.esporte : 0);
  const allDone = total > 0 && done === total;

  // O que ficou para trás ontem: conteúdo repetido hoje, treino sem check-in, meta de leitura não cumprida.
  const yesterday = addDays(date, -1);
  const [prev] = await withUser(ctx.userId, (tx) => tx<{ trained: boolean; read: boolean }[]>`
    select exists (select 1 from public.workout_checkins where user_id = ${ctx.userId} and checkin_date = ${yesterday}) as trained,
           exists (select 1 from public.reading_logs where user_id = ${ctx.userId} and log_date = ${yesterday}
                   group by log_date having sum(pages) >= max(goal)) as read`);
  // Estrela de cada dia da semana (estudo; treino ou leitura garantem a azul).
  const weekStars = new Map(
    (
      await withUser(ctx.userId, (tx) => tx<{ date: string; done: number }[]>`
        select to_char(day, 'YYYY-MM-DD') as date, done from public.day_stars()
        where day between ${stats.week[0].date} and ${stats.week[6].date}`)
    ).map((r) => [r.date, r.done]),
  );
  const missed: Missed[] = [
    ...items.filter((i) => i.minutes > 0 && i.repeated && !i.completed && i.title).map((i) => ({ area: i.area as MissedArea, title: i.title! })),
    ...(sportOn && sport && !prev.trained && !sportDone ? [{ area: "esporte" as const, title: `${sport.emoji} ${sport.nome}` }] : []),
    ...(book && book.started_at < date && !prev.read && !readingItem?.completed ? [{ area: "leitura" as const, title: book.title }] : []),
  ];

  const progressText: Record<CardArea, string> = {
    leitura: reading ? `${reading.streak} ${reading.streak === 1 ? "dia seguido" : "dias seguidos"} · ${reading.finishedTotal} ${reading.finishedTotal === 1 ? "livro concluído" : "livros concluídos"}` : "",
    financeiro: `${stats.counts.lessons} de ${stats.counts.lessons_total} aulas publicadas concluídas`,
    news: `${stats.counts.news} ${stats.counts.news === 1 ? "edição lida" : "edições lidas"}`,
    espiritualidade: `${stats.counts.bible} ${stats.counts.bible === 1 ? "capítulo estudado" : "capítulos estudados"}`,
    idiomas: `${stats.counts.english} ${stats.counts.english === 1 ? "aula concluída" : "aulas concluídas"}`,
  };

  return (
    <div className="space-y-6">
      <VicksBubble look={stars.look} name={firstName(ctx)} done={stars.done} today={date} missed={missed} remaining={total - done} newsOn={plan.news > 0} />
      {/* Painel do dia */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#0b1a2b] via-[#10243a] to-[#1d3f63] p-5 text-white shadow-xl sm:p-7">
        <div aria-hidden className="pointer-events-none absolute -top-24 -right-16 size-72 rounded-full bg-gold-500/10 blur-2xl" />
        <div aria-hidden className="pointer-events-none absolute -bottom-28 -left-10 size-64 rounded-full bg-[#2b5a85]/40 blur-3xl" />

        <div className="relative flex items-start justify-between gap-4">
          <div className="min-w-0">
            <p className="text-xs font-semibold tracking-[0.18em] text-gold-500 uppercase sm:text-sm">{formatLongDate(date)}</p>
            <h1 className="mt-2 font-display text-[1.75rem] leading-tight font-bold sm:text-4xl">Olá, {firstName(ctx)}.</h1>
            <p className="mt-1.5 max-w-md text-sm text-white/75 sm:text-base">
              {allDone ? "Dia completo. Você fez a sua parte hoje." : `Sua rotina de hoje: ${total} ${total === 1 ? "seção" : "seções"}, ${fmtMinutes(remaining)} restantes.`}
            </p>
          </div>
          <ProgressRing done={done} total={total} />
        </div>

        <div className="relative mt-6 grid grid-cols-3 gap-2 sm:gap-3">
          <StatPill icon={Flame} tone="text-orange-400" value={`${stats.streak}`} label={stats.streak === 1 ? "dia seguido" : "dias seguidos"} />
          <StatPill icon={Star} tone="text-gold-500" value={`Nível ${stats.level}`} label={`${stats.points} pontos`} />
          <StatPill icon={Trophy} tone="text-gold-500" value={`${achievements.filter((a) => a.unlocked).length}/${achievements.length}`} label="conquistas" />
        </div>

        <div className="relative mt-4">
          <div className="flex items-center justify-between text-xs text-white/70">
            <span>Nível {stats.level}</span>
            <span>faltam {stats.pointsToNext} pontos para o nível {stats.level + 1}</span>
          </div>
          <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-white/10">
            <div className="h-full rounded-full bg-gradient-to-r from-gold-600 to-gold-500" style={{ width: `${Math.round(stats.levelProgress * 100)}%` }} />
          </div>
        </div>

        {/* Semana */}
        <div className="relative mt-5 flex items-center justify-between gap-1 rounded-2xl bg-white/5 px-2 py-3 sm:px-4">
          {stats.week.map((d, i) => {
            const full = d.planned > 0 && d.done >= d.planned;
            const partial = d.done > 0 && !full;
            return (
              <div key={d.date} className="flex flex-1 flex-col items-center gap-1.5">
                <span className={cn("text-[11px] font-semibold", d.isToday ? "text-gold-500" : "text-white/60")}>{WEEKDAYS[i]}</span>
                <span
                  className={cn(
                    "flex size-8 items-center justify-center rounded-full text-xs font-bold sm:size-9",
                    full && "bg-gold-500/25 ring-1 ring-gold-500",
                    partial && "bg-white/10",
                    !full && !partial && (d.future ? "bg-white/5 text-white/30" : "bg-white/10 text-white/50"),
                    d.isToday && !full && "ring-2 ring-gold-500",
                  )}
                  title={d.planned ? `${d.done} de ${d.planned} seções` : undefined}
                >
                  {(weekStars.get(d.date) ?? d.done) > 0 ? <StarIcon tier={tierFor(weekStars.get(d.date) ?? d.done)} className="size-6" /> : Number(d.date.slice(8))}
                </span>
              </div>
            );
          })}
        </div>

        <QuickRewards
          checkedIn={presence.todayChecked}
          weekDays={presence.days.filter((d) => d.checked).length}
          weeklyCoins={presence.pending.reduce((s, w) => s + w.coins, 0)}
          claimCount={claimable.length}
          claimCoins={claimable.reduce((t, a) => t + a.coins, 0)}
          unlocked={achievements.filter((a) => a.unlocked).length}
          total={achievements.length}
        />

        <Link href="/plano" className="relative mt-4 inline-flex min-h-10 items-center gap-1.5 rounded-lg px-2 text-sm text-white/70 hover:bg-white/10 hover:text-white">
          <Settings2 className="size-4" aria-hidden /> Ajustar minha rotina
        </Link>
      </section>

      {/* Estrelas, Vicoins e avatar */}
      <Link
        href="/estrelas"
        className="flex items-center gap-4 rounded-2xl border border-line bg-surface p-4 transition-shadow hover:shadow-lg sm:p-5"
      >
        <Avatar look={stars.look} className="size-20 shrink-0 rounded-2xl sm:size-24" />
        <div className="min-w-0 flex-1">
          <p className="text-xs font-semibold tracking-[0.16em] text-gold-600 uppercase">Estrela de hoje</p>
          <p className="mt-1 flex items-center gap-2 font-display text-lg leading-tight font-bold text-navy-800">
            <StarIcon tier={stars.today} className="size-7 shrink-0" />
            {stars.today ? STARS[stars.today].label : "Conclua uma seção para ganhar"}
          </p>
          <p className="mt-1 text-sm text-ink-soft">
            {stars.done < 4 ? `Mais ${4 - stars.done} ${4 - stars.done === 1 ? "seção" : "seções"} para a estrela de ouro · ` : "Ouro garantido! · "}
            <span className="font-semibold text-gold-600">{stars.balance.balance} Vicoins</span>
          </p>
        </div>
        <span className="hidden shrink-0 rounded-lg bg-[#b42318] px-3 py-2 text-xs font-bold text-white sm:inline">Loja de Natal</span>
      </Link>

      {allDone && (
        <section className="flex items-center gap-4 rounded-2xl border-2 border-gold-500 bg-gold-100 p-4 sm:p-5">
          <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-gold-500 text-navy-950">
            <PartyPopper className="size-6" aria-hidden />
          </span>
          <div>
            <p className="font-display text-lg font-bold text-navy-800">Dia completo! +{BONUS_FULL_DAY} pontos de bônus</p>
            <p className="text-sm text-ink-soft">Amanhã cada seção traz o próximo conteúdo. Volte para manter a sequência.</p>
          </div>
        </section>
      )}

      {/* Seções do dia */}
      <div>
        <h2 className="mb-3 flex items-center gap-2 font-display text-lg font-bold text-navy-800">
          <Sparkles className="size-5 text-gold-600" aria-hidden /> Sua rotina de hoje
        </h2>
        <div className="grid gap-4 md:grid-cols-2">
          {active.map((item) => (
            <SectionCard
              key={item.area}
              item={item}
              progress={progressText[item.area]}
              action={item.area === "leitura" && book ? <ReadingDoneButton goal={book.daily_goal} done={item.completed} /> : undefined}
            />
          ))}
          {sportOn && (
      <section className="flex flex-col overflow-hidden rounded-2xl bg-gradient-to-br from-[#0f5132] via-[#1f8a4c] to-[#3fb37a] p-4 text-white shadow-md sm:p-5">
        <div className="flex items-center justify-between gap-3">
          <Link href="/treinos" className="min-w-0 hover:underline">
            <p className="flex items-center gap-2 text-xs font-semibold tracking-[0.16em] text-white/80 uppercase">
              <Dumbbell className="size-4" aria-hidden /> Esporte · {plan.esporte} min
            </p>
            <p className="mt-0.5 flex items-center gap-2 font-display text-lg leading-tight font-bold">
              {sport ? (
                <>
                  <span aria-hidden>{workout.sports.map((x) => sportBySlug(x)?.emoji).join(" ")}</span>{" "}
                  {workout.sports.length === 1 ? sport.nome : `${workout.sports.length} esportes`}
                </>
              ) : (
                "Escolha seu esporte e ganhe um kit para o Vicks"
              )}
            </p>
          </Link>
          <span className="flex shrink-0 items-center gap-1 rounded-full bg-white/15 px-2.5 py-1 text-xs font-semibold">
            <Flame className="size-3.5" aria-hidden /> {workout.streak}
          </span>
        </div>
        <div className="mt-3 flex items-center justify-between gap-1 rounded-xl bg-white/10 px-2 py-2">
          {workout.week.map((d, i) => (
            <div key={d.date} className="flex flex-1 flex-col items-center gap-1">
              <span className={cn("text-[10px] font-semibold", d.isToday ? "text-white" : "text-white/70")}>{WEEKDAYS[i]}</span>
              <span className={cn("flex size-7 items-center justify-center rounded-full text-[11px] font-bold", d.sport ? "bg-white/25" : "bg-white/10 text-white/60", d.isToday && "ring-2 ring-white")}>
                {d.sport ? <StarIcon tier="verde" className="size-5" /> : Number(d.date.slice(8))}
              </span>
            </div>
          ))}
        </div>
        <div className="mt-auto pt-3">
          {sport ? (
            <CheckInButton done={!!workout.todaySport} sports={workout.sports} doneSport={workout.todaySport} />
          ) : (
            <Link href="/treinos" className="flex min-h-12 items-center justify-center gap-2 rounded-2xl bg-white text-sm font-bold text-[#1f8a4c] shadow">
              Escolher modalidade · cada treino vale +{GREEN_COINS} Vicoins <ArrowRight className="size-4" aria-hidden />
            </Link>
          )}
        </div>
      </section>
          )}
        </div>
        <p className="mt-3 text-center text-xs text-ink-soft">
          Cada seção concluída vale {POINTS_PER_SECTION} pontos. Concluir todas no mesmo dia vale +{BONUS_FULL_DAY}.
        </p>
      </div>

      {/* Conquistas (check-in, bônus e resgate ficam nos atalhos do bloco azul do topo) */}
      <section className="rounded-2xl border border-line bg-surface p-4 shadow-sm sm:p-5">
        <div className="flex items-center justify-between gap-2">
          <h2 className="flex items-center gap-2 font-display text-lg font-bold text-navy-800">
            <Medal className="size-5 text-gold-600" aria-hidden /> Conquistas
          </h2>
          <Link href="/conquistas" className="flex min-h-10 items-center gap-1 text-sm font-semibold text-gold-600 hover:underline">
            Ver todas <ArrowRight className="size-4" aria-hidden />
          </Link>
        </div>
        <ul className="mt-3 space-y-2">
          {nextGoals.map((a) => (
            <li key={a.id} className="flex items-center gap-3">
              <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-mist">
                <Award className="size-5 text-ink-soft" aria-hidden />
              </span>
              <div className="min-w-0 flex-1">
                <p className="flex items-center justify-between gap-2 text-sm font-semibold text-navy-800">
                  <span className="truncate">{a.label}</span>
                  <span className="shrink-0 text-xs font-bold text-gold-600">+{a.coins}</span>
                </p>
                <p className="truncate text-xs text-ink-soft">
                  {a.hint} · {Math.min(a.value, a.goal)}/{a.goal}
                </p>
                <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-mist">
                  <div className="h-full rounded-full bg-gold-500" style={{ width: `${Math.round(a.progress * 100)}%` }} />
                </div>
              </div>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

function ProgressRing({ done, total }: { done: number; total: number }) {
  const r = 34;
  const c = 2 * Math.PI * r;
  const pct = total ? done / total : 0;
  return (
    <div className="relative size-24 shrink-0 sm:size-28" role="img" aria-label={`${done} de ${total} seções concluídas hoje`}>
      <svg viewBox="0 0 80 80" className="size-full -rotate-90">
        <circle cx="40" cy="40" r={r} fill="none" stroke="rgba(255,255,255,.12)" strokeWidth="8" />
        <circle cx="40" cy="40" r={r} fill="none" stroke="#c5a15b" strokeWidth="8" strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - pct)} />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="font-display text-2xl font-bold tabular-nums">
          {done}/{total}
        </span>
        <span className="text-[10px] tracking-wide text-white/70 uppercase">hoje</span>
      </div>
    </div>
  );
}

function StatPill({ icon: Icon, tone, value, label }: { icon: LucideIcon; tone: string; value: string; label: string }) {
  return (
    <div className="rounded-2xl bg-white/[0.07] px-3 py-3 ring-1 ring-white/10">
      <Icon className={cn("size-5", tone)} aria-hidden />
      <p className="mt-1.5 font-display text-lg leading-tight font-bold tabular-nums sm:text-xl">{value}</p>
      <p className="text-[11px] leading-tight text-white/65 sm:text-xs">{label}</p>
    </div>
  );
}

function SectionCard({ item, progress, action }: { item: CardItem; progress: string; action?: React.ReactNode }) {
  const t = THEME[item.area];
  const Icon = t.icon;
  const info = ROUTINE[item.area];

  const content = (
    <>
      <div className={cn("relative h-36 overflow-hidden bg-gradient-to-br sm:h-40", t.gradient)}>
        {item.image ? (
          // eslint-disable-next-line @next/next/no-img-element -- imagens editoriais externas com crédito registrado na leitura
          <img src={item.image} alt="" loading="lazy" className={cn("size-full object-cover transition-transform duration-500 group-hover:scale-105", item.completed && "grayscale-[60%]")} />
        ) : (
          <Icon aria-hidden className="absolute -right-4 -bottom-6 size-40 text-white/10" />
        )}
        <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
        <div className="absolute inset-x-0 top-0 flex items-center justify-between p-3">
          <span className={cn("flex items-center gap-2 rounded-full py-1 pr-3 pl-1 text-xs font-bold shadow", t.badge)}>
            <span className="flex size-7 items-center justify-center rounded-full bg-white/20">
              <Icon className="size-4" aria-hidden />
            </span>
            {info.short}
          </span>
          <span className="flex items-center gap-1 rounded-full bg-black/45 px-2.5 py-1 text-xs font-semibold text-white backdrop-blur">
            <Clock className="size-3.5" aria-hidden /> {item.minutes} min
          </span>
        </div>
        <p className="absolute bottom-3 left-4 right-4 text-xs font-bold tracking-[0.16em] text-white/90 uppercase">{info.label}</p>
        {item.completed && (
          <span className="absolute right-3 bottom-3 flex items-center gap-1 rounded-full bg-success px-3 py-1 text-xs font-bold text-white shadow">
            <CheckCircle2 className="size-4" aria-hidden /> Concluído
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col p-4 sm:p-5">
        {item.title ? (
          <>
            {item.kicker && <p className="text-xs font-semibold text-ink-soft">{item.kicker}</p>}
            <h3 className="mt-1 font-display text-lg leading-snug font-bold text-navy-800 sm:text-xl">
              {action && item.href ? (
                <Link href={item.href} className="hover:underline">
                  {item.title}
                </Link>
              ) : (
                item.title
              )}
            </h3>
            {item.subtitle && <p className="mt-1 line-clamp-2 text-sm leading-relaxed text-ink-soft">{item.subtitle}</p>}
            <p className="mt-3 flex items-center gap-1.5 text-xs text-ink-soft">
              <Trophy className="size-3.5 text-gold-600" aria-hidden /> {progress}
            </p>
            {item.credit && <p className="mt-1 text-[10px] text-ink-soft/80">{item.credit}</p>}
            <div className="mt-auto pt-4">
              {action ?? (item.completed ? (
                <span className="flex min-h-11 items-center justify-center gap-2 rounded-xl border border-success/30 bg-success/5 text-sm font-semibold text-success">
                  <CheckCircle2 className="size-4" aria-hidden /> Feito hoje · rever conteúdo
                </span>
              ) : (
                <span className="flex min-h-12 items-center justify-center gap-2 rounded-xl bg-navy-800 text-sm font-semibold text-white transition-colors group-hover:bg-navy-700">
                  {item.repeated ? (
                    <>
                      <RotateCcw className="size-4" aria-hidden /> Continuar de onde parei
                    </>
                  ) : (
                    <>
                      Começar agora <ArrowRight className="size-4" aria-hidden />
                    </>
                  )}
                </span>
              ))}
            </div>
          </>
        ) : (
          <p className="text-sm leading-relaxed text-ink-soft">{EMPTY[item.area]}</p>
        )}
      </div>
    </>
  );

  const className = cn("group flex flex-col overflow-hidden rounded-2xl border border-line bg-surface shadow-sm ring-1", t.ring);
  // Com ação própria (ex.: botão da leitura), o card não pode ser um link inteiro: só o título leva à seção.
  return item.href && !action ? (
    <Link href={item.href} className={cn(className, "transition-all hover:-translate-y-0.5 hover:shadow-lg")}>
      {content}
    </Link>
  ) : (
    <section className={className}>{content}</section>
  );
}
