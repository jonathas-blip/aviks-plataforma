import type { Metadata } from "next";
import Link from "next/link";
import { BookOpenText, Clock, Search, Sparkles } from "lucide-react";
import { getSessionContext } from "@/lib/auth";
import { getTodayEditionId, listEditions, listTopics, plainExcerpt } from "@/lib/data/news";

export const metadata: Metadata = { title: "Aviks News" };

export default async function NewsPage({ searchParams }: PageProps<"/news">) {
  const params = await searchParams;
  const q = typeof params.q === "string" ? params.q.trim().slice(0, 80) : "";
  const area = typeof params.area === "string" ? params.area : "";
  const ctx = await getSessionContext();
  const todayId = await getTodayEditionId(ctx.userId);
  const [editions, topics] = await Promise.all([
    listEditions(ctx.userId, { query: q || undefined, topic: area || undefined }),
    listTopics(ctx.userId),
  ]);
  const filtering = Boolean(q || area);

  return (
    <div className="-mx-4 -my-6 min-h-full bg-paper px-4 py-8 sm:-mx-6 sm:px-6 lg:-mx-10 lg:-my-10 lg:px-10 lg:py-12">
      <header className="mx-auto max-w-3xl border-y-4 border-double border-navy-800 py-5 text-center">
        <p className="font-serif text-3xl font-black tracking-wide text-navy-800 sm:text-4xl">
          Aviks <span className="text-gold-600">News</span>
        </p>
        <p className="mt-1 text-xs font-bold uppercase tracking-[0.35em] text-gold-600">Conhecimento é poder</p>
        <p className="mt-1 text-[11px] uppercase tracking-[0.25em] text-sepia">Jornal diário de conhecimento</p>
      </header>


      <section className="mx-auto mt-8 max-w-3xl" aria-live="polite">
        {editions.length === 0 ? (
          <div className="border-t border-paper-3 py-12 text-center">
            <h1 className="font-serif text-2xl font-bold text-navy-800">
              {filtering ? "Nenhuma edição encontrada" : "Nenhuma edição liberada ainda"}
            </h1>
            <p className="mx-auto mt-3 max-w-md leading-relaxed text-ink">
              {filtering ? (
                "Tente outro termo ou outra área temática."
              ) : (
                <>
                  O Aviks News começa pela edição nº 1 e libera uma edição por dia. Inclua o News na{" "}
                  <Link href="/plano" className="font-semibold underline underline-offset-2">
                    sua rotina
                  </Link>{" "}
                  para receber a primeira.
                </>
              )}
            </p>
          </div>
        ) : (
          <>
            {!filtering && (
              <Link
                href={`/news/${editions[0].edition_number}`}
                className="group block overflow-hidden rounded-2xl border border-paper-3 bg-paper-2 shadow-sm transition-shadow hover:shadow-lg"
              >
                {editions[0].cover_url && (
                  // eslint-disable-next-line @next/next/no-img-element -- imagens editoriais com crédito registrado
                  <img src={editions[0].cover_url} alt={editions[0].cover_alt ?? ""} className="aspect-[16/9] w-full object-cover sepia-[.12]" />
                )}
                <div className="p-5 sm:p-7">
                  <p className="inline-flex items-center gap-2 rounded-full bg-navy-800 px-3 py-1 text-xs font-bold tracking-[0.18em] text-gold-500 uppercase">
                    <Sparkles className="size-3.5" aria-hidden /> {editions[0].id === todayId ? "Edição de hoje" : "Última edição liberada"} · nº{" "}
                    {editions[0].edition_number}
                  </p>
                  <p className="mt-4 text-xs font-semibold tracking-wide text-wine uppercase">{editions[0].topic_name}</p>
                  <h1 className="mt-2 font-serif text-[1.8rem] leading-tight font-black text-navy-800 sm:text-4xl">{editions[0].title}</h1>
                  {editions[0].subtitle && <p className="mt-2 text-lg leading-relaxed text-sepia">{editions[0].subtitle}</p>}
                  <p className="mt-4 leading-relaxed text-ink">{plainExcerpt(editions[0].introduction_md, 260)}</p>
                  <span className="mt-6 flex min-h-12 w-full items-center justify-center gap-2 rounded-lg bg-navy-800 px-5 font-semibold text-white group-hover:bg-navy-700 sm:w-auto sm:inline-flex">
                    <BookOpenText className="size-5" aria-hidden /> Ler a edição completa · {editions[0].reading_time_minutes} min
                  </span>
                </div>
              </Link>
            )}

            {!filtering && (
              <p className="mt-4 rounded-xl border border-gold-500/40 bg-gold-100/60 px-4 py-3 text-sm leading-relaxed text-navy-800">
                📬 Uma edição nova por dia: <strong>conclua a edição de hoje para liberar a próxima amanhã.</strong> Se não concluir, ela continua aqui
                até você ler.
              </p>
            )}

            {(filtering ? editions : editions.slice(1)).length > 0 && (
              <>
                {!filtering && <h2 className="mt-10 mb-3 font-display text-sm font-bold tracking-[0.22em] text-wine uppercase">Edições que você já recebeu</h2>}
                <ol className="space-y-3">
                  {(filtering ? editions : editions.slice(1)).map((e) => (
                    <li key={e.id}>
                      <Link
                        href={`/news/${e.edition_number}`}
                        className="flex gap-4 rounded-xl border border-paper-3 bg-paper-2/70 p-3 transition-colors hover:bg-paper-2"
                      >
                        {e.cover_url && (
                          // eslint-disable-next-line @next/next/no-img-element -- imagens editoriais com crédito registrado
                          <img src={e.cover_url} alt="" className="size-20 shrink-0 rounded-lg object-cover sm:size-24" />
                        )}
                        <span className="min-w-0">
                          <span className="block text-xs font-semibold tracking-wide text-sepia uppercase">
                            Nº {e.edition_number} · {e.topic_name}
                          </span>
                          <span className="mt-1 block font-serif text-lg leading-snug font-bold text-navy-800">{e.title}</span>
                          <span className="mt-1 flex items-center gap-1 text-sm text-sepia">
                            <Clock className="size-3.5" aria-hidden /> {e.reading_time_minutes} min de leitura
                          </span>
                        </span>
                      </Link>
                    </li>
                  ))}
                </ol>
              </>
            )}
          </>
        )}
      </section>

      <details open={filtering} className="mx-auto mt-10 max-w-3xl rounded-xl border border-paper-3 bg-paper-2/60 px-4 py-3">
        <summary className="flex min-h-11 cursor-pointer items-center gap-2 font-semibold text-navy-800">
          <Search className="size-4" aria-hidden /> Buscar no arquivo de edições
        </summary>
      <form method="get" className="mt-3 flex flex-col gap-3 sm:flex-row" role="search">
        <label className="relative flex-1">
          <span className="sr-only">Pesquisar por título</span>
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-sepia" aria-hidden />
          <input
            name="q"
            defaultValue={q}
            placeholder="Pesquisar edições por título"
            className="min-h-12 w-full rounded-lg border border-paper-3 bg-paper-2 py-3 pr-3 pl-9 text-base text-ink placeholder:text-sepia/80 focus:border-navy-700 focus:outline-none"
          />
        </label>
        <label>
          <span className="sr-only">Filtrar por área temática</span>
          <select
            name="area"
            defaultValue={area}
            className="min-h-12 w-full rounded-lg border border-paper-3 bg-paper-2 px-3 text-base text-ink sm:w-56"
          >
            <option value="">Todas as áreas</option>
            {topics.map((t) => (
              <option key={t.slug} value={t.slug}>
                {t.name}
              </option>
            ))}
          </select>
        </label>
        <button type="submit" className="min-h-12 rounded-lg bg-navy-800 px-5 font-semibold text-white hover:bg-navy-700">
          Buscar
        </button>
      </form>
      </details>
    </div>
  );
}
