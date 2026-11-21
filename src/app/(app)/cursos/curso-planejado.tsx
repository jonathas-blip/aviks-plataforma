import Link from "next/link";
import { BookOpen, ChevronRight, Clock, GraduationCap, Layers, Lock, Sparkles } from "lucide-react";
import type { CursoPlanejado } from "@/lib/cursos-planejados";
import { CURSOS_PLANEJADOS } from "@/lib/cursos-planejados";
import { BackLink } from "@/components/back-link";
import { cn } from "@/lib/cn";

const pad = (n: number) => String(n).padStart(2, "0");
const totalAulas = (c: CursoPlanejado) => c.modulos.reduce((s, m) => s + m.aulas.length, 0);

/** Caixas "em breve" de Meus Cursos: o clique abre o plano do curso. */
export function CursosEmBreve() {
  return CURSOS_PLANEJADOS.map((c) => (
    <Link
      key={c.slug}
      href={`/cursos/${c.slug}`}
      className="group flex flex-col overflow-hidden rounded-3xl border border-line bg-surface shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-lg"
    >
      <div className={cn("relative h-36 overflow-hidden bg-gradient-to-br p-4 text-white", c.cor.capa)}>
        <span aria-hidden className="absolute -right-2 -bottom-6 text-[7rem] opacity-20">
          {c.emoji}
        </span>
        <span className={cn("inline-flex items-center gap-1.5 rounded-full bg-white/90 px-3 py-1 text-xs font-bold", c.cor.selo)}>
          <Sparkles className="size-4" aria-hidden /> Em breve · ~30 dias
        </span>
        <p className="absolute right-4 bottom-3 left-4 font-display text-xl leading-tight font-bold">{c.nome}</p>
      </div>
      <div className="flex flex-1 flex-col p-4">
        <p className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-ink-soft">
          <span className="inline-flex items-center gap-1">
            <Layers className="size-3.5" aria-hidden /> {c.modulos.length} módulos
          </span>
          <span className="inline-flex items-center gap-1">
            <BookOpen className="size-3.5" aria-hidden /> {totalAulas(c)} aulas planejadas
          </span>
        </p>
        <p className="mt-3 line-clamp-2 text-sm text-ink-soft">{c.descricao}</p>
        <span className="mt-4 flex min-h-11 items-center justify-center gap-2 rounded-xl bg-mist text-sm font-semibold text-navy-800 group-hover:bg-line">
          <Lock className="size-4" aria-hidden /> Ver o que vem por aí
        </span>
      </div>
    </Link>
  ));
}

/** Página de detalhes de um curso planejado: módulos e aulas do plano, todos "em produção". */
export function CursoPlanejadoPage({ curso: c }: { curso: CursoPlanejado }) {
  return (
    <div className="space-y-6">
      <BackLink href="/cursos" label="Meus Cursos" />

      <section className={cn("relative overflow-hidden rounded-3xl bg-gradient-to-br p-5 text-white shadow-xl sm:p-7", c.cor.capa)}>
        <span aria-hidden className="pointer-events-none absolute -right-4 -bottom-10 text-[9rem] opacity-15">
          {c.emoji}
        </span>
        <div className="relative flex items-start gap-4">
          <span className="flex size-14 shrink-0 items-center justify-center rounded-2xl bg-white text-3xl shadow-lg sm:size-16" aria-hidden>
            {c.emoji}
          </span>
          <div className="min-w-0">
            <p className="text-xs font-semibold tracking-[0.18em] text-white/85 uppercase">Curso livre · em breve</p>
            <h2 className="mt-1 font-display text-2xl leading-tight font-bold sm:text-3xl">{c.nome}</h2>
            <p className="mt-2 max-w-2xl text-sm text-white/85">{c.descricao}</p>
          </div>
        </div>

        <div className="relative mt-5 grid grid-cols-3 gap-2 sm:gap-3">
          <Pill value={`${c.modulos.length}`} label="módulos" />
          <Pill value={`${totalAulas(c)}`} label="aulas de ~30 min" />
          <Pill value="~30" label="dias de curso" />
        </div>

        <p className="relative mt-5 flex items-start gap-2 rounded-2xl bg-white/15 p-3 text-sm text-white ring-1 ring-white/20">
          <Clock className="mt-0.5 size-4 shrink-0" aria-hidden />
          As aulas estão em produção. Quando o primeiro módulo for publicado, o curso poderá ser escolhido na sua rotina.
        </p>
      </section>

      <section>
        <h2 className="mb-3 flex items-center gap-2 font-display text-lg font-bold text-navy-800">
          <GraduationCap className={cn("size-5", c.cor.selo)} aria-hidden /> O que você vai aprender
        </h2>
        <ol className="space-y-3">
          {c.modulos.map((m, i) => (
            <li key={m.titulo}>
              <details className="group rounded-2xl border border-line bg-surface shadow-sm">
                <summary className="flex min-h-12 cursor-pointer list-none items-center gap-3 p-4 sm:p-5 [&::-webkit-details-marker]:hidden">
                  <span className={cn("flex size-12 shrink-0 flex-col items-center justify-center rounded-xl font-display leading-none text-white", c.cor.destaque)}>
                    <span className="text-[9px] font-semibold tracking-wider uppercase opacity-80">Mód.</span>
                    <span className="text-lg font-bold">{pad(i + 1)}</span>
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-display text-[15px] leading-snug font-bold text-navy-800 sm:text-base">{m.titulo}</span>
                    <span className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-ink-soft">
                      <span className="inline-flex items-center gap-1 rounded-full bg-mist px-2 py-0.5 font-semibold">
                        <Lock className="size-3.5" aria-hidden /> Em produção
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <BookOpen className="size-3.5" aria-hidden /> {m.aulas.length} aulas
                      </span>
                    </span>
                  </span>
                  <ChevronRight className="size-5 shrink-0 text-ink-soft transition-transform group-open:rotate-90" aria-hidden />
                </summary>
                <ul className="space-y-1.5 border-t border-line px-4 pt-3 pb-4 sm:px-5">
                  {m.aulas.map((a, j) => (
                    <li key={a} className="flex items-start gap-2.5 text-sm text-ink">
                      <span aria-hidden className="mt-1 size-3 shrink-0 rounded-full border-2 border-line" />
                      <span className="min-w-0 flex-1">
                        <span className="font-semibold">
                          Aula {pad(i + 1)}.{j + 1}
                        </span>{" "}
                        · {a}
                      </span>
                    </li>
                  ))}
                </ul>
              </details>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}

function Pill({ value, label }: { value: string; label: string }) {
  return (
    <div className="rounded-2xl bg-white/15 px-3 py-3 ring-1 ring-white/20">
      <p className="font-display text-lg leading-tight font-bold tabular-nums sm:text-xl">{value}</p>
      <p className="text-[11px] leading-tight text-white/80 sm:text-xs">{label}</p>
    </div>
  );
}
