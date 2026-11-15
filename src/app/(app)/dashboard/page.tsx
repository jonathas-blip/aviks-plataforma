import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowRight, BookOpen, CheckCircle2, Clock, GraduationCap, Languages, Newspaper, RotateCcw, Settings2, type LucideIcon } from "lucide-react";
import { firstName, getSessionContext } from "@/lib/auth";
import { AREA_INFO, formatLongDate, getStudyPlan, getToday, type Area, type TodayItem } from "@/lib/data/plano";
import { cn } from "@/lib/cn";

export const metadata: Metadata = { title: "Estudo de hoje" };

const ICON: Record<Area, LucideIcon> = { financeiro: GraduationCap, news: Newspaper, espiritualidade: BookOpen, idiomas: Languages };
const ACCENT: Record<Area, string> = {
  financeiro: "bg-navy-800",
  news: "bg-gold-500",
  espiritualidade: "bg-wine",
  idiomas: "bg-[#2f6b4f]",
};
const EMPTY: Record<Area, string> = {
  financeiro: "Os 14 cursos da Formação Executiva estão sendo montados com o seu conteúdo programático. As aulas aparecem aqui assim que forem publicadas.",
  news: "Não há edição nova disponível hoje. A próxima aparece aqui automaticamente.",
  espiritualidade: "O próximo capítulo do Caderno de Formação Bíblica aparece aqui automaticamente.",
  idiomas: "A próxima aula de inglês aparece aqui automaticamente.",
};

const fmtMinutes = (m: number) => (m >= 60 ? `${Math.floor(m / 60)} h${m % 60 ? ` ${m % 60} min` : ""}` : `${m} min`);

export default async function DashboardPage() {
  const ctx = await getSessionContext();
  const plan = await getStudyPlan(ctx.userId);
  if (!plan) redirect("/plano");

  const { date, items } = await getToday(ctx.userId, plan);
  const active = items.filter((i) => i.minutes > 0);
  const done = active.filter((i) => i.completed).length;
  const total = active.reduce((s, i) => s + i.minutes, 0);
  const remaining = active.filter((i) => !i.completed).reduce((s, i) => s + i.minutes, 0);

  return (
    <>
      <header className="mb-7">
        <p className="text-sm font-semibold tracking-[0.14em] text-gold-600 uppercase">{formatLongDate(date)}</p>
        <h1 className="mt-2 font-display text-[1.7rem] leading-tight font-bold text-navy-800 sm:text-4xl">Olá, {firstName(ctx)}.</h1>
        <p className="mt-1.5 text-[15px] text-ink-soft sm:text-base">Este é o seu estudo de hoje. Desenvolva conhecimento. Amplie sua visão. Transforme decisões.</p>
      </header>

      <section aria-label="Resumo do dia" className="mb-6 flex flex-wrap items-center gap-x-6 gap-y-3 rounded-2xl bg-navy-900 px-5 py-4 text-white">
        <div className="flex items-center gap-2">
          <Clock className="size-5 text-gold-500" aria-hidden />
          <span className="font-display text-lg font-bold tabular-nums">{fmtMinutes(total)}</span>
          <span className="text-sm text-white/70">por dia</span>
        </div>
        <div className="flex items-center gap-2">
          <CheckCircle2 className="size-5 text-gold-500" aria-hidden />
          <span className="font-display text-lg font-bold tabular-nums">
            {done} de {active.length}
          </span>
          <span className="text-sm text-white/70">{done === active.length ? "tudo concluído hoje" : `seções · faltam ${fmtMinutes(remaining)}`}</span>
        </div>
        <Link href="/plano" className="ml-auto flex min-h-10 items-center gap-1.5 rounded-lg px-2 text-sm text-white/75 hover:bg-white/10 hover:text-white">
          <Settings2 className="size-4" aria-hidden /> Ajustar tempo
        </Link>
      </section>

      <div className="grid gap-4 md:grid-cols-2">
        {active.map((item) => (
          <SectionCard key={item.area} item={item} />
        ))}
      </div>
    </>
  );
}

function SectionCard({ item }: { item: TodayItem }) {
  const Icon = ICON[item.area];
  const info = AREA_INFO[item.area];
  const body = (
    <>
      <span aria-hidden className={cn("absolute inset-x-0 top-0 h-1.5", ACCENT[item.area])} />
      <div className="flex items-start justify-between gap-3">
        <p className="flex items-center gap-2 text-xs font-bold tracking-[0.14em] text-gold-600 uppercase">
          <Icon className="size-4" aria-hidden /> {info.label}
        </p>
        <span className="shrink-0 rounded-full bg-mist px-2.5 py-1 text-xs font-semibold text-navy-800 tabular-nums">{item.minutes} min</span>
      </div>

      {item.title ? (
        <>
          {item.kicker && <p className="mt-4 text-sm text-ink-soft">{item.kicker}</p>}
          <h2 className="mt-1 font-display text-xl leading-snug font-bold text-navy-800">{item.title}</h2>
          {item.subtitle && <p className="mt-1.5 line-clamp-2 text-[15px] leading-relaxed text-ink-soft">{item.subtitle}</p>}
          <div className="mt-auto flex flex-wrap items-center gap-2 pt-5">
            {item.completed ? (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-success/10 px-3 py-1.5 text-sm font-semibold text-success">
                <CheckCircle2 className="size-4" aria-hidden /> Concluído
              </span>
            ) : (
              <span className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-navy-800 px-4 text-sm font-semibold text-white group-hover:bg-navy-700">
                {item.repeated ? "Continuar" : "Começar"} <ArrowRight className="size-4" aria-hidden />
              </span>
            )}
            {item.repeated && !item.completed && (
              <span className="inline-flex items-center gap-1 text-xs text-ink-soft">
                <RotateCcw className="size-3.5" aria-hidden /> continua de ontem
              </span>
            )}
          </div>
        </>
      ) : (
        <p className="mt-4 text-[15px] leading-relaxed text-ink-soft">{EMPTY[item.area]}</p>
      )}
    </>
  );

  const className = cn(
    "group relative flex min-h-56 flex-col overflow-hidden rounded-2xl border border-line bg-surface p-5 pt-6 sm:p-6 sm:pt-7",
    item.completed && "bg-surface/70",
  );
  return item.href ? (
    <Link href={item.href} className={cn(className, "transition-shadow hover:shadow-md")}>
      {body}
    </Link>
  ) : (
    <section className={className}>{body}</section>
  );
}
