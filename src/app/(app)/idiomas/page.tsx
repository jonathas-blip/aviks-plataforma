import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, CheckCircle2, Flag, MapPin } from "lucide-react";
import { StudyHistory } from "@/components/study-history";
import { getSessionContext } from "@/lib/auth";
import { withUser } from "@/lib/db";
import { userLanguage } from "@/lib/data/plano";
import { LANGS, LESSONS_PER_LEVEL, langRange, levelOf } from "@/lib/ingles/niveis";
import { cn } from "@/lib/cn";

export const metadata: Metadata = { title: "Aviks Idiomas" };

export default async function IdiomasPage() {
  const ctx = await getSessionContext();
  const { lang, enrolled, lastSeq, perLevel } = await withUser(ctx.userId, async (tx) => {
    const lang = await userLanguage(tx, ctx.userId);
    const [lo, hi] = langRange(lang);
    const [e] = await tx<{ level: number }[]>`select level from public.english_enrollment where user_id = ${ctx.userId} and language = ${lang}`;
    const [last] = await tx<{ sequence: number }[]>`
      select c.sequence from public.study_assignments a join public.study_contents c on c.id = a.content_id
      where a.user_id = ${ctx.userId} and a.area = 'idiomas' and c.sequence >= ${lo} and c.sequence < ${hi}
      order by a.study_date desc limit 1`;
    const rows = await tx<{ level: number; n: number }[]>`
      select ((sequence % 10000) / 1000)::int as level, count(*)::int as n from public.study_contents
      where area = 'idiomas' and published and sequence >= ${lo} and sequence < ${hi} group by 1`;
    return { lang, enrolled: e?.level ?? null, lastSeq: last?.sequence ?? null, perLevel: new Map(rows.map((r) => [r.level, r.n])) };
  });
  const L = LANGS[lang];
  const current = (lastSeq ? levelOf(lastSeq)?.n : null) ?? enrolled;
  const inLevel = lastSeq ? lastSeq % 1000 : 0;
  const fr = lang === "frances";

  return (
    <div className="space-y-8">
      <section
        className={cn(
          "relative overflow-hidden rounded-3xl bg-gradient-to-br p-5 text-white shadow-xl sm:p-7",
          fr ? "from-[#1b2f6b] via-[#2d4a9a] to-[#c8505a]" : "from-[#1d4632] via-[#2f6b4f] to-[#5f9e7e]",
        )}
      >
        <span aria-hidden className="pointer-events-none absolute -top-2 right-3 text-6xl opacity-90 sm:text-7xl">
          {fr ? "🇫🇷" : "🇺🇸"}
        </span>
        <p className="pr-16 text-xs font-semibold tracking-[0.18em] text-white/80 uppercase">{L.brand} · {fr ? "do zero ao B1" : "do básico ao avançado"}</p>
        <h1 className="mt-1 pr-16 font-display text-2xl font-bold sm:text-3xl">
          {current ? `Você está no Nível ${current} · ${L.levels.find((l) => l.n === current)?.cefr}` : "Descubra o seu nível"}
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-white/85">{L.journey}</p>
        <p className="mt-2 text-xs text-white/75">
          Um idioma por vez: para trocar, vá em{" "}
          <Link href="/plano" className="font-semibold underline">
            Minha rotina
          </Link>
          . Cada idioma guarda o seu ponto.
        </p>
        {current && lastSeq && (
          <div className="mt-4">
            <div className="flex justify-between text-xs text-white/80">
              <span>Aula {inLevel} de {LESSONS_PER_LEVEL} do nível</span>
              <span>{Math.round((inLevel / LESSONS_PER_LEVEL) * 100)}%</span>
            </div>
            <div className="mt-1.5 h-2.5 overflow-hidden rounded-full bg-white/15">
              <div className="h-full rounded-full bg-white" style={{ width: `${Math.round((inLevel / LESSONS_PER_LEVEL) * 100)}%` }} />
            </div>
          </div>
        )}
        <Link
          href="/idiomas/nivelamento"
          className={cn("mt-5 inline-flex min-h-12 items-center gap-2 rounded-xl bg-white px-4 text-sm font-bold hover:bg-gold-100", fr ? "text-[#1b2f6b]" : "text-[#1d4632]")}
        >
          {current ? "Refazer o teste de nível" : "Fazer o teste rápido de nível"} <ArrowRight className="size-4" aria-hidden />
        </Link>
      </section>

      <section>
        <h2 className="mb-3 flex items-center gap-2 font-display text-lg font-bold text-navy-800">
          <Flag className="size-5 text-gold-600" aria-hidden /> Sua jornada
        </h2>
        <ol className="space-y-2">
          {L.levels.map((l) => {
            const done = current !== null && l.n < current;
            const here = l.n === current;
            const ready = perLevel.get(l.n) ?? 0;
            return (
              <li
                key={l.n}
                className={cn("flex gap-3 rounded-2xl border bg-surface p-4", here ? "border-[#2f6b4f] ring-2 ring-[#2f6b4f]/20" : "border-line")}
              >
                <span
                  className={cn(
                    "flex size-12 shrink-0 flex-col items-center justify-center rounded-xl font-display leading-none font-bold",
                    done ? "bg-success text-white" : here ? "bg-[#2f6b4f] text-white" : "bg-mist text-navy-800",
                  )}
                >
                  <span className="text-[10px] opacity-80">Nível</span>
                  <span className="text-lg">{l.n}</span>
                </span>
                <div className="min-w-0 flex-1">
                  <p className="flex flex-wrap items-center gap-2 font-display font-bold text-navy-800">
                    {l.cefr} · {l.nome}
                    {here && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#e9f5ee] px-2 py-0.5 text-xs font-semibold text-[#2f6b4f]">
                        <MapPin className="size-3.5" aria-hidden /> você está aqui
                      </span>
                    )}
                    {done && <CheckCircle2 className="size-4 text-success" aria-label="Concluído" />}
                  </p>
                  <p className="mt-0.5 text-sm text-ink-soft">{l.foco}</p>
                  <p className="mt-1 text-xs text-ink-soft">
                    ~{l.meses} meses · {ready >= LESSONS_PER_LEVEL ? `${LESSONS_PER_LEVEL} aulas` : ready > 0 ? `${ready} de ${LESSONS_PER_LEVEL} aulas publicadas` : "em produção"}
                    {!fr && l.n === 7 && " · opcional"}
                  </p>
                </div>
              </li>
            );
          })}
        </ol>
      </section>

      <StudyHistory
        area="idiomas"
        title="Aviks"
        accent="Idiomas"
        lines={["Do básico ao avançado · Trabalho e viagem", "Suas aulas"]}
        empty="A primeira aula aparece na sua rotina de hoje."
      />
    </div>
  );
}
