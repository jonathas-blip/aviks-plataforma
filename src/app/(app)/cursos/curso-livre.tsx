import Link from "next/link";
import { ArrowRight, BookOpen, CheckCircle2, ChevronRight, Clock, GraduationCap, Layers, Lock, PlayCircle } from "lucide-react";
import { getSessionContext } from "@/lib/auth";
import { withUser } from "@/lib/db";
import { getMyLessonProgress } from "@/lib/data/formacao";
import { loadPublishedTrack } from "@/lib/data/formacao-dia";
import { getFinanceBlockProgress, getStudyPlan } from "@/lib/data/plano";
import { CURSOS_LIVRES, type CursoLivre } from "@/lib/cursos-livres";
import { BackLink } from "@/components/back-link";
import { cn } from "@/lib/cn";

const pad = (n: number) => String(n).padStart(2, "0");
const fmtMinutes = (m: number) => (m >= 60 ? `${Math.floor(m / 60)}h${m % 60 ? ` ${m % 60}min` : ""}` : `${m} min`);

/** Caixas dos cursos livres em produção (src/lib/cursos-livres.ts) em Meus Cursos, com o progresso da pessoa. */
export async function CursosLivresBoxes() {
  const ctx = await getSessionContext();
  const [progress, ...blocks] = await Promise.all([getMyLessonProgress(ctx.userId), ...CURSOS_LIVRES.map((c) => getFinanceBlockProgress(ctx.userId, c.slug))]);
  const done = new Set(progress.filter((p) => p.status === "concluida").map((p) => p.lesson_id));
  return CURSOS_LIVRES.map((c, i) => {
    const b = blocks[i];
    const ids = [...b.byLesson.keys()];
    const lessonsDone = ids.filter((id) => done.has(id)).length;
    const pct = b.total ? Math.round((b.done / b.total) * 100) : 0;
    return (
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
            <GraduationCap className="size-4" aria-hidden /> Curso livre · ~30 dias
          </span>
          <p className="absolute right-4 bottom-3 left-4 font-display text-xl leading-tight font-bold">{c.nome}</p>
        </div>
        <div className="flex flex-1 flex-col p-4">
          <p className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-ink-soft">
            <span className="inline-flex items-center gap-1">
              <Layers className="size-3.5" aria-hidden /> {c.modulos.length} módulos
            </span>
            <span className="inline-flex items-center gap-1">
              <BookOpen className="size-3.5" aria-hidden /> {lessonsDone}/{ids.length} aulas concluídas
            </span>
          </p>
          <div className="mt-3 flex items-center justify-between text-xs text-ink-soft">
            <span>Seu progresso</span>
            <span className="font-bold text-navy-800">{pct}%</span>
          </div>
          <div className="mt-1 h-2.5 overflow-hidden rounded-full bg-mist">
            <div className={cn("h-full rounded-full bg-gradient-to-r", c.cor.barra)} style={{ width: `${pct}%` }} />
          </div>
          <span className={cn("mt-4 flex min-h-11 items-center justify-center gap-2 rounded-xl text-sm font-semibold text-white", c.cor.botao)}>
            Ver o curso <ArrowRight className="size-4" aria-hidden />
          </span>
        </div>
      </Link>
    );
  });
}

type ModuleState = "concluido" | "andamento" | "disponivel" | "breve";
const LABEL: Record<ModuleState, { label: string; icon: typeof CheckCircle2 }> = {
  concluido: { label: "Concluído", icon: CheckCircle2 },
  andamento: { label: "Em andamento", icon: PlayCircle },
  disponivel: { label: "Disponível", icon: BookOpen },
  breve: { label: "Em produção", icon: Lock },
};

/** Página de um curso livre em produção: módulos do plano, aulas publicadas e o progresso por etapas (como a do Claude). */
export async function CursoLivrePage({ curso: c }: { curso: CursoLivre }) {
  const ctx = await getSessionContext();
  const [published, blocks, progress, plan] = await Promise.all([
    withUser(ctx.userId, (tx) => loadPublishedTrack(tx, c.slug)),
    getFinanceBlockProgress(ctx.userId, c.slug),
    getMyLessonProgress(ctx.userId),
    getStudyPlan(ctx.userId),
  ]);
  const completed = new Set(progress.filter((p) => p.status === "concluida").map((p) => p.lesson_id));
  const minutesOf = new Map<string, number>();
  for (const b of published.flat) minutesOf.set(b.lessonId, (minutesOf.get(b.lessonId) ?? 0) + b.minutes);

  const modules = c.modulos.map((title, i) => {
    const position = i + 1;
    const lessons = published.lessons.filter((l) => l.course_position === position).sort((a, b) => a.lesson_position - b.lesson_position);
    const steps = lessons.reduce(
      (s, l) => {
        const b = blocks.byLesson.get(l.id);
        return { done: s.done + (completed.has(l.id) ? (b?.total ?? 0) : (b?.done ?? 0)), total: s.total + (b?.total ?? 0) };
      },
      { done: 0, total: 0 },
    );
    const done = lessons.filter((l) => completed.has(l.id)).length;
    const state: ModuleState = lessons.length === 0 ? "breve" : done === lessons.length ? "concluido" : steps.done > 0 ? "andamento" : "disponivel";
    const minutes = lessons.reduce((s, l) => s + (minutesOf.get(l.id) ?? 0), 0);
    return { position, title, lessons, done, percent: steps.total ? (steps.done / steps.total) * 100 : 0, minutes, state };
  });

  const total = modules.reduce((s, m) => s + m.lessons.length, 0);
  const done = modules.reduce((s, m) => s + m.done, 0);
  const pct = blocks.total ? Math.round((blocks.done / blocks.total) * 100) : 0;
  const finished = modules.filter((m) => m.state === "concluido").length;
  const available = modules.filter((m) => m.state !== "breve").length;
  const current = modules.find((m) => m.state === "andamento") ?? modules.find((m) => m.state === "disponivel");
  const isMine = plan?.course === c.slug && plan.financeiro > 0;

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
            <p className="text-xs font-semibold tracking-[0.18em] text-white/85 uppercase">Curso livre · {c.modulos.length} módulos</p>
            <h2 className="mt-1 font-display text-2xl leading-tight font-bold sm:text-3xl">{c.nome}</h2>
            <p className="mt-2 max-w-2xl text-sm text-white/85">{c.descricao}</p>
          </div>
        </div>

        <div className="relative mt-5 grid grid-cols-3 gap-2 sm:gap-3">
          <Pill value={`${finished}/${c.modulos.length}`} label="módulos concluídos" />
          <Pill value={`${done}/${total}`} label="aulas concluídas" />
          <Pill value={`${available}`} label={available === 1 ? "módulo no ar" : "módulos no ar"} />
        </div>

        <div className="relative mt-4">
          <div className="flex items-center justify-between text-xs text-white/80">
            <span>Progresso no curso</span>
            <span className="font-semibold text-white">{pct}%</span>
          </div>
          <div className="mt-1.5 h-2.5 overflow-hidden rounded-full bg-white/20">
            <div className="h-full rounded-full bg-white" style={{ width: `${pct}%` }} />
          </div>
          <p className="mt-2 text-xs text-white/75">Novas aulas chegam aos poucos; os módulos em produção aparecem assim que forem publicados.</p>
        </div>

        <Link
          href={isMine ? "/formacao/hoje" : "/plano"}
          className={cn("relative mt-5 flex min-h-12 items-center justify-center gap-2 rounded-xl bg-white px-4 text-sm font-bold transition-colors hover:bg-mist sm:inline-flex", c.cor.selo)}
        >
          {isMine ? (current ? `Continuar · Módulo ${pad(current.position)}` : "Abrir a aula de hoje") : "Escolher este curso na rotina"}
          <ArrowRight className="size-4" aria-hidden />
        </Link>
      </section>

      <section>
        <h2 className="mb-3 flex items-center gap-2 font-display text-lg font-bold text-navy-800">
          <Layers className={cn("size-5", c.cor.icone)} aria-hidden /> Módulos do curso
        </h2>
        <ol className="space-y-3">
          {modules.map((m) => {
            const st = LABEL[m.state];
            const Icon = st.icon;
            const chip =
              m.state === "concluido"
                ? "bg-success/10 text-success"
                : m.state === "andamento"
                  ? cn(c.cor.acento, "text-white")
                  : m.state === "disponivel"
                    ? "bg-navy-100 text-navy-800"
                    : "bg-mist text-ink-soft";
            return (
              <li key={m.position}>
                <details className={cn("group rounded-2xl border bg-surface shadow-sm", m.state === "andamento" ? c.cor.borda : "border-line", m.state === "breve" && "opacity-75")}>
                  <summary className="flex cursor-pointer list-none items-center gap-3 p-4 sm:p-5 [&::-webkit-details-marker]:hidden">
                    <span
                      className={cn(
                        "flex size-12 shrink-0 flex-col items-center justify-center rounded-xl font-display leading-none",
                        m.state === "concluido" ? "bg-success text-white" : m.state === "breve" ? "bg-mist text-ink-soft" : cn(c.cor.acento, "text-white"),
                      )}
                    >
                      <span className="text-[9px] font-semibold tracking-wider uppercase opacity-80">Mód.</span>
                      <span className="text-lg font-bold">{pad(m.position)}</span>
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block font-display text-[15px] leading-snug font-bold text-navy-800 sm:text-base">{m.title}</span>
                      <span className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-ink-soft">
                        <span className={cn("inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-semibold", chip)}>
                          <Icon className="size-3.5" aria-hidden /> {st.label}
                        </span>
                        {m.lessons.length > 0 && (
                          <>
                            <span className="inline-flex items-center gap-1">
                              <BookOpen className="size-3.5" aria-hidden /> {m.done}/{m.lessons.length} aulas
                            </span>
                            <span className="inline-flex items-center gap-1">
                              <Clock className="size-3.5" aria-hidden /> {fmtMinutes(m.minutes)}
                            </span>
                          </>
                        )}
                      </span>
                      {m.lessons.length > 0 && (
                        <span className="mt-2 block h-1.5 overflow-hidden rounded-full bg-mist">
                          <span className={cn("block h-full rounded-full", m.state === "concluido" ? "bg-success" : c.cor.acento)} style={{ width: `${Math.round(m.percent)}%` }} />
                        </span>
                      )}
                    </span>
                    <ChevronRight className="size-5 shrink-0 text-ink-soft transition-transform group-open:rotate-90" aria-hidden />
                  </summary>

                  <div className="border-t border-line px-4 pt-3 pb-4 sm:px-5">
                    {m.lessons.length > 0 ? (
                      <ul className="space-y-1.5">
                        {m.lessons.map((l) => {
                          const ok = completed.has(l.id);
                          const b = blocks.byLesson.get(l.id);
                          return (
                            <li key={l.id} className="flex items-start gap-2.5 text-sm">
                              {ok ? (
                                <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-success" aria-label="Concluída" />
                              ) : (
                                <span aria-hidden className="mt-1 size-3 shrink-0 rounded-full border-2 border-line" />
                              )}
                              <span className={cn("min-w-0 flex-1", ok ? "text-ink-soft" : "text-ink")}>
                                <span className="font-semibold">
                                  Aula {pad(m.position)}.{l.lesson_position}
                                </span>{" "}
                                · {l.title}
                              </span>
                              <span className="shrink-0 text-xs text-ink-soft">
                                {!ok && (b?.done ?? 0) > 0 ? `${b!.done}/${b!.total} etapas` : `${minutesOf.get(l.id) ?? 0} min`}
                              </span>
                            </li>
                          );
                        })}
                      </ul>
                    ) : (
                      <p className="text-sm text-ink-soft">Este módulo está em produção e aparece aqui assim que for publicado.</p>
                    )}
                  </div>
                </details>
              </li>
            );
          })}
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
