import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, BookOpen, GraduationCap, Layers } from "lucide-react";
import { getSessionContext } from "@/lib/auth";
import { CFO_MODULES, courseLessons, getMyLessonProgress, getTrack } from "@/lib/data/formacao";
import { getFinanceBlockProgress } from "@/lib/data/plano";
import { PageHeader } from "@/components/ui";
import { CursosEmBreve } from "./curso-planejado";
import { CursosLivresBoxes } from "./curso-livre";

export const metadata: Metadata = { title: "Meus Cursos" };

/** Caixas dos cursos da pessoa. O clique abre os detalhes do curso (módulos, aulas e avaliações). */
export default async function MeusCursosPage() {
  const ctx = await getSessionContext();
  const [track, progress, blocks] = await Promise.all([
    getTrack(ctx.userId, { onlyPublished: true }),
    getMyLessonProgress(ctx.userId),
    getFinanceBlockProgress(ctx.userId),
  ]);
  const lessons = (track?.courses ?? []).filter((c) => c.status === "publicado").flatMap(courseLessons);
  const done = new Set(progress.filter((p) => p.status === "concluida").map((p) => p.lesson_id));
  const lessonsDone = lessons.filter((l) => done.has(l.id)).length;
  const pct = blocks.total ? Math.round((blocks.done / blocks.total) * 100) : 0;
  const vendas = await getFinanceBlockProgress(ctx.userId, "vendas-estetica");
  const vendasIds = [...vendas.byLesson.keys()];
  const vendasLessons = vendasIds.length;
  const vendasDone = vendasIds.filter((id) => done.has(id)).length;
  const vendasPct = vendas.total ? Math.round((vendas.done / vendas.total) * 100) : 0;
  const claude = await getFinanceBlockProgress(ctx.userId, "claude");
  const claudeIds = [...claude.byLesson.keys()];
  const claudeDone = claudeIds.filter((id) => done.has(id)).length;
  const claudePct = claude.total ? Math.round((claude.done / claude.total) * 100) : 0;

  return (
    <div className="space-y-6">
      <PageHeader eyebrow="Meus Cursos" title="Seus cursos" description="Toque no curso para ver módulos, aulas e avaliações." />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <Link
          href="/cursos/formacao-cfo"
          className="group flex flex-col overflow-hidden rounded-3xl border border-line bg-surface shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-lg"
        >
          <div className="relative h-36 overflow-hidden bg-gradient-to-br from-[#0b1a2b] via-[#10243a] to-[#2b5a85] p-4 text-white">
            <GraduationCap aria-hidden className="absolute -right-6 -bottom-8 size-44 text-white/10" />
            <span className="inline-flex items-center gap-1.5 rounded-full bg-gold-500 px-3 py-1 text-xs font-bold text-navy-950">
              <GraduationCap className="size-4" aria-hidden /> Conhecimento específico
            </span>
            <p className="absolute right-4 bottom-3 left-4 font-display text-xl leading-tight font-bold">Curso de Formação de CFO</p>
          </div>
          <div className="flex flex-1 flex-col p-4">
            <p className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-ink-soft">
              <span className="inline-flex items-center gap-1">
                <Layers className="size-3.5" aria-hidden /> {CFO_MODULES.length} módulos
              </span>
              <span className="inline-flex items-center gap-1">
                <BookOpen className="size-3.5" aria-hidden /> {lessonsDone}/{lessons.length} aulas concluídas
              </span>
            </p>
            <div className="mt-3 flex items-center justify-between text-xs text-ink-soft">
              <span>Seu progresso</span>
              <span className="font-bold text-navy-800">{pct}%</span>
            </div>
            <div className="mt-1 h-2.5 overflow-hidden rounded-full bg-mist">
              <div className="h-full rounded-full bg-gradient-to-r from-gold-600 to-gold-500" style={{ width: `${pct}%` }} />
            </div>
            <span className="mt-4 flex min-h-11 items-center justify-center gap-2 rounded-xl bg-navy-800 text-sm font-semibold text-white group-hover:bg-navy-700">
              Ver o curso <ArrowRight className="size-4" aria-hidden />
            </span>
          </div>
        </Link>

        <Link
          href="/cursos/vendas-estetica"
          className="group flex flex-col overflow-hidden rounded-3xl border border-line bg-surface shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-lg"
        >
          <div className="relative h-36 overflow-hidden bg-gradient-to-br from-[#5b2245] via-[#9d3d6b] to-[#e8a0bf] p-4 text-white">
            <span aria-hidden className="absolute -right-2 -bottom-6 text-[7rem] opacity-20">
              💆
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/90 px-3 py-1 text-xs font-bold text-[#7a2c55]">
              <GraduationCap className="size-4" aria-hidden /> Conhecimento específico
            </span>
            <p className="absolute right-4 bottom-3 left-4 font-display text-xl leading-tight font-bold">Vendas para Estética</p>
          </div>
          <div className="flex flex-1 flex-col p-4">
            <p className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-ink-soft">
              <span className="inline-flex items-center gap-1">
                <Layers className="size-3.5" aria-hidden /> 7 módulos
              </span>
              <span className="inline-flex items-center gap-1">
                <BookOpen className="size-3.5" aria-hidden /> {vendasDone}/{vendasLessons} aulas concluídas
              </span>
            </p>
            <div className="mt-3 flex items-center justify-between text-xs text-ink-soft">
              <span>Seu progresso</span>
              <span className="font-bold text-navy-800">{vendasPct}%</span>
            </div>
            <div className="mt-1 h-2.5 overflow-hidden rounded-full bg-mist">
              <div className="h-full rounded-full bg-gradient-to-r from-[#9d3d6b] to-[#e8a0bf]" style={{ width: `${vendasPct}%` }} />
            </div>
            <span className="mt-4 flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[#9d3d6b] text-sm font-semibold text-white group-hover:bg-[#7a2c55]">
              Ver o curso <ArrowRight className="size-4" aria-hidden />
            </span>
          </div>
        </Link>

        <Link
          href="/cursos/claude"
          className="group flex flex-col overflow-hidden rounded-3xl border border-line bg-surface shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-lg"
        >
          <div className="relative h-36 overflow-hidden bg-gradient-to-br from-[#6b2a14] via-[#c15f3c] to-[#f0b896] p-4 text-white">
            <span aria-hidden className="absolute -right-2 -bottom-6 text-[7rem] opacity-20">
              ✨
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/90 px-3 py-1 text-xs font-bold text-[#8f3f22]">
              <GraduationCap className="size-4" aria-hidden /> Curso livre · ~30 dias
            </span>
            <p className="absolute right-4 bottom-3 left-4 font-display text-xl leading-tight font-bold">Claude do básico ao avançado</p>
          </div>
          <div className="flex flex-1 flex-col p-4">
            <p className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-ink-soft">
              <span className="inline-flex items-center gap-1">
                <Layers className="size-3.5" aria-hidden /> 6 módulos
              </span>
              <span className="inline-flex items-center gap-1">
                <BookOpen className="size-3.5" aria-hidden /> {claudeDone}/{claudeIds.length} aulas concluídas
              </span>
            </p>
            <div className="mt-3 flex items-center justify-between text-xs text-ink-soft">
              <span>Seu progresso</span>
              <span className="font-bold text-navy-800">{claudePct}%</span>
            </div>
            <div className="mt-1 h-2.5 overflow-hidden rounded-full bg-mist">
              <div className="h-full rounded-full bg-gradient-to-r from-[#c15f3c] to-[#f0b896]" style={{ width: `${claudePct}%` }} />
            </div>
            <span className="mt-4 flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[#c15f3c] text-sm font-semibold text-white group-hover:bg-[#8f3f22]">
              Ver o curso <ArrowRight className="size-4" aria-hidden />
            </span>
          </div>
        </Link>

        <CursosLivresBoxes />
        <CursosEmBreve />
      </div>
    </div>
  );
}
