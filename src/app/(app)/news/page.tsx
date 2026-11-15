import type { Metadata } from "next";
import Link from "next/link";
import { Clock, Search } from "lucide-react";
import { getSessionContext } from "@/lib/auth";
import { formatDate, listEditions, listTopics, plainExcerpt } from "@/lib/data/news";

export const metadata: Metadata = { title: "AVIKs News" };

export default async function NewsPage({ searchParams }: PageProps<"/news">) {
  const params = await searchParams;
  const q = typeof params.q === "string" ? params.q.trim().slice(0, 80) : "";
  const area = typeof params.area === "string" ? params.area : "";
  const ctx = await getSessionContext();
  const [editions, topics] = await Promise.all([
    listEditions(ctx.userId, { query: q || undefined, topic: area || undefined }),
    listTopics(ctx.userId),
  ]);
  const filtering = Boolean(q || area);

  return (
    <div className="-mx-4 -my-6 min-h-full bg-paper px-4 py-8 sm:-mx-6 sm:px-6 lg:-mx-10 lg:-my-10 lg:px-10 lg:py-12">
      <header className="mx-auto max-w-3xl border-y-4 border-double border-navy-800 py-5 text-center">
        <p className="font-serif text-3xl font-black tracking-wide text-navy-800 sm:text-4xl">
          AVIKs <span className="text-gold-600">NEWS</span>
        </p>
        <p className="mt-1 text-xs font-bold uppercase tracking-[0.35em] text-gold-600">Conhecimento é poder</p>
        <p className="mt-1 text-[11px] uppercase tracking-[0.25em] text-sepia">Jornal diário de conhecimento</p>
      </header>

      <form method="get" className="mx-auto mt-8 flex max-w-3xl flex-col gap-3 sm:flex-row" role="search">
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

      <section className="mx-auto mt-8 max-w-3xl" aria-live="polite">
        {editions.length === 0 ? (
          <div className="border-t border-paper-3 py-12 text-center">
            <h1 className="font-serif text-2xl font-bold text-navy-800">
              {filtering ? "Nenhuma edição encontrada" : "Nenhuma edição publicada ainda"}
            </h1>
            <p className="mx-auto mt-3 max-w-md leading-relaxed text-ink">
              {filtering
                ? "Tente outro termo ou outra área temática."
                : "As edições aparecem aqui depois de passar pelo fluxo editorial: rascunho, revisão, aprovação e publicação."}
            </p>
          </div>
        ) : (
          <ol className="divide-y divide-paper-3 border-y border-paper-3">
            {editions.map((e) => (
              <li key={e.id} className="grid gap-4 py-6 sm:grid-cols-[1fr_200px]">
                <div className="min-w-0">
                  <p className="text-xs font-semibold uppercase tracking-wide text-sepia">
                    Edição nº {e.edition_number} · {formatDate(e.publication_date)} · {e.topic_name}
                  </p>
                  <h2 className="mt-2 font-serif text-xl font-bold leading-snug text-navy-800">
                    <Link href={`/news/${e.edition_number}`} className="hover:underline">
                      {e.title}
                    </Link>
                  </h2>
                  {e.subtitle && <p className="mt-1 text-ink-soft">{e.subtitle}</p>}
                  <p className="mt-2 text-sm leading-relaxed text-ink">{plainExcerpt(e.introduction_md, 180)}</p>
                  <p className="mt-2 flex items-center gap-1 text-sm text-sepia">
                    <Clock className="size-4" aria-hidden /> {e.reading_time_minutes} min de leitura
                  </p>
                </div>
                {e.cover_url && (
                  // eslint-disable-next-line @next/next/no-img-element -- imagens editoriais com crédito registrado
                  <img src={e.cover_url} alt={e.cover_alt ?? ""} className="aspect-[4/3] w-full rounded-md object-cover sm:order-last" />
                )}
              </li>
            ))}
          </ol>
        )}
      </section>
    </div>
  );
}
