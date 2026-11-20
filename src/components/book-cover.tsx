import { fallbackCover } from "@/lib/gamificacao/leitura";
import { cn } from "@/lib/cn";

/** Capa do livro: a do Open Library quando existe; senão, uma capa desenhada com título e autor. */
export function BookCover({ title, author, url, className }: { title: string; author?: string | null; url?: string | null; className?: string }) {
  if (url)
    return (
      // eslint-disable-next-line @next/next/no-img-element -- capa externa (Open Library)
      <img src={url} alt={`Capa de ${title}`} loading="lazy" className={cn("aspect-[2/3] rounded-lg bg-mist object-cover shadow-md", className)} />
    );
  const { bg, fg } = fallbackCover(title);
  return (
    <div
      role="img"
      aria-label={`Capa de ${title}`}
      className={cn("relative flex aspect-[2/3] flex-col justify-between overflow-hidden rounded-lg p-2.5 shadow-md", className)}
      style={{ background: bg, color: fg }}
    >
      <span aria-hidden className="absolute inset-y-0 left-0 w-1.5 bg-black/20" />
      <span className="line-clamp-4 font-serif text-[13px] leading-tight font-bold">{title}</span>
      {author && <span className="line-clamp-2 text-[10px] opacity-80">{author}</span>}
    </div>
  );
}
