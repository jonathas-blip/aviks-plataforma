import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowRight, Plus, Settings2 } from "lucide-react";
import { getSessionContext } from "@/lib/auth";
import { withUser } from "@/lib/db";
import { getMyLessonProgress } from "@/lib/data/formacao";
import { getFinanceBlockProgress, getStudyPlan, getStudyStats, todaySP } from "@/lib/data/plano";
import { getReading } from "@/lib/data/leitura";
import { getWorkouts } from "@/lib/data/treinos";
import { LANGS, langCode } from "@/lib/ingles/niveis";
import { ROUTINE, ROUTINE_KEYS, courseName, trackOf, type RoutineKey } from "@/lib/rotina";
import { PageHeader } from "@/components/ui";
import { cn } from "@/lib/cn";

export const metadata: Metadata = { title: "Minha Trilha" };

const GRADIENT: Record<RoutineKey, string> = {
  financeiro: "from-[#10243a] via-[#183653] to-[#2b5a85]",
  idiomas: "from-[#1d4632] via-[#2f6b4f] to-[#5f9e7e]",
  news: "from-[#8a6a2f] via-[#c5a15b] to-[#e5d8c1]",
  espiritualidade: "from-[#4a1420] via-[#7a2232] to-[#b0565f]",
  leitura: "from-[#7c2d12] via-[#c2410c] to-[#fb923c]",
  esporte: "from-[#0f5132] via-[#1f8a4c] to-[#3fb37a]",
};

const HREF: Record<RoutineKey, string> = {
  financeiro: "/cursos/formacao-cfo",
  idiomas: "/idiomas",
  news: "/news",
  espiritualidade: "/espiritualidade",
  leitura: "/leitura",
  esporte: "/treinos",
};

type BlockInfo = { main: string; detail: string; percent: number | null };

/** Um bloco por seção escolhida na rotina, com o avanço pessoal. O clique abre a seção. */
export default async function TrilhaPage() {
  const ctx = await getSessionContext();
  const plan = await getStudyPlan(ctx.userId);
  if (!plan) redirect("/plano");
  const today = todaySP();
  // O bloco "Cursos" acompanha o curso escolhido na rotina (CFO ou Vendas para Estética).
  const [stats, blocks, progress, reading, workouts, english] = await Promise.all([
    getStudyStats(ctx.userId),
    getFinanceBlockProgress(ctx.userId, trackOf(plan.course)),
    getMyLessonProgress(ctx.userId),
    getReading(ctx.userId),
    getWorkouts(ctx.userId, today.slice(0, 7)),
    withUser(ctx.userId, (tx) => tx<{ level: number }[]>`select level from public.english_enrollment where user_id = ${ctx.userId} and language = ${langCode(plan.language)}`),
  ]);

  const lessonIds = [...blocks.byLesson.keys()];
  const doneLessons = new Set(progress.filter((p) => p.status === "concluida").map((p) => p.lesson_id));
  const lessonsDone = lessonIds.filter((id) => doneLessons.has(id)).length;
  const level = english[0] ? LANGS[langCode(plan.language)].levels.find((l) => l.n === english[0].level) : null;
  const book = reading.current;

  const info: Record<RoutineKey, BlockInfo> = {
    financeiro: {
      main: `${blocks.total ? Math.round((blocks.done / blocks.total) * 100) : 0}% · ${courseName(plan.course)}`,
      detail: `${lessonsDone} de ${lessonIds.length} aulas concluídas · ${blocks.done} etapas estudadas`,
      percent: blocks.total ? (blocks.done / blocks.total) * 100 : 0,
    },
    idiomas: {
      main: `${LANGS[langCode(plan.language)].brand.replace("Aviks ", "")} · ${level ? `Nível ${level.n} · ${level.cefr}` : "teste de nível pendente"}`,
      detail: `${stats.counts.english} ${stats.counts.english === 1 ? "aula concluída" : "aulas concluídas"}`,
      percent: null,
    },
    news: {
      main: `${stats.counts.news} ${stats.counts.news === 1 ? "edição lida" : "edições lidas"}`,
      detail: "Uma edição nova por dia, liberada ao concluir a anterior",
      percent: null,
    },
    espiritualidade: {
      main: `${stats.counts.bible} ${stats.counts.bible === 1 ? "capítulo estudado" : "capítulos estudados"}`,
      detail: "Caderno de Formação Bíblica, um capítulo por dia",
      percent: null,
    },
    leitura: {
      main: book ? book.title : "Nenhum livro em leitura",
      detail: book
        ? `${book.pages_read}${book.total_pages ? ` de ${book.total_pages}` : ""} páginas · ${reading.finishedTotal} ${reading.finishedTotal === 1 ? "livro concluído" : "livros concluídos"}`
        : "Cadastre o livro que está lendo",
      percent: book?.total_pages ? Math.min(100, (book.pages_read / book.total_pages) * 100) : null,
    },
    esporte: {
      main: `${workouts.monthCount} ${workouts.monthCount === 1 ? "treino" : "treinos"} no mês`,
      detail: `${workouts.streak} ${workouts.streak === 1 ? "dia seguido" : "dias seguidos"} · ${workouts.total} no total`,
      percent: null,
    },
  };

  const chosen = ROUTINE_KEYS.filter((k) => plan[k] > 0 || (k === "leitura" && book));
  const others = ROUTINE_KEYS.filter((k) => !chosen.includes(k));

  return (
    <div className="space-y-6">
      <PageHeader eyebrow="Minha Trilha" title="Sua evolução em cada seção" description="Toque em uma seção para ver os detalhes." />

      <div className="grid gap-4 sm:grid-cols-2">
        {chosen.map((k) => {
          const r = ROUTINE[k];
          const b = info[k];
          return (
            <Link
              key={k}
              href={k === "financeiro" ? `/cursos/${plan.course ?? "formacao-cfo"}` : HREF[k]}
              className="group flex flex-col overflow-hidden rounded-2xl border border-line bg-surface shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-lg"
            >
              <div className={cn("relative flex items-center gap-3 bg-gradient-to-br p-4 text-white", GRADIENT[k])}>
                <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-white/20 text-2xl" aria-hidden>
                  {r.emoji}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-[11px] font-semibold tracking-[0.14em] text-white/80 uppercase">{r.label}</span>
                  <span className="block font-display text-lg leading-tight font-bold">{r.short}</span>
                </span>
                <span className="shrink-0 rounded-full bg-black/25 px-2.5 py-1 text-xs font-semibold">{plan[k] || r.min} min/dia</span>
              </div>
              <div className="flex flex-1 flex-col p-4">
                <p className="font-display text-lg leading-snug font-bold text-navy-800">{b.main}</p>
                <p className="mt-1 text-sm text-ink-soft">{b.detail}</p>
                {b.percent !== null && (
                  <div className="mt-3 h-2 overflow-hidden rounded-full bg-mist">
                    <div className="h-full rounded-full bg-gradient-to-r from-gold-600 to-gold-500" style={{ width: `${Math.round(b.percent)}%` }} />
                  </div>
                )}
                <span className="mt-auto flex items-center gap-1 pt-3 text-sm font-semibold text-gold-600 group-hover:underline">
                  Ver detalhes <ArrowRight className="size-4" aria-hidden />
                </span>
              </div>
            </Link>
          );
        })}
      </div>

      {others.length > 0 && (
        <section className="rounded-2xl border border-dashed border-line p-4">
          <p className="text-sm font-semibold text-navy-800">Fora da sua rotina</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {others.map((k) => (
              <Link key={k} href="/plano" className="inline-flex min-h-10 items-center gap-1.5 rounded-full border border-line bg-surface px-3 text-sm text-ink-soft hover:border-navy-700">
                <Plus className="size-4" aria-hidden /> {ROUTINE[k].emoji} {ROUTINE[k].short}
              </Link>
            ))}
          </div>
        </section>
      )}

      <Link href="/plano" className="inline-flex min-h-10 items-center gap-1.5 text-sm font-semibold text-ink-soft hover:text-navy-800">
        <Settings2 className="size-4" aria-hidden /> Ajustar minha rotina
      </Link>
    </div>
  );
}
