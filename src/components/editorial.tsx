import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

/**
 * Renderizador editorial (Markdown enxuto, sem HTML bruto) usado nos cadernos de leitura:
 * Aviks News, Caderno de Formação Bíblica e Aviks Idiomas.
 *
 * Suporta:
 *   ## Título de seção        ### Subtítulo
 *   parágrafos com **negrito** e *itálico*
 *   > citação / versículo (a última linha iniciada por "— " vira a referência)
 *   - listas  e  1. listas numeradas
 *   ![texto alternativo](https://... "legenda||crédito||licença||url da fonte")
 *   :::tipo Título opcional  ...  :::   (tipos: reflexao, resumo, licao, destaque, dialogo, fontes)
 *   ---                        (divisor ornamental)
 */

type Block =
  | { kind: "h2" | "h3" | "p"; text: string }
  | { kind: "quote"; lines: string[]; cite: string | null }
  | { kind: "ul" | "ol"; items: string[] }
  | { kind: "img"; alt: string; src: string; caption?: string; credit?: string; license?: string; source?: string }
  | { kind: "box"; variant: string; title: string | null; blocks: Block[] }
  | { kind: "table"; head: string[]; rows: string[][] }
  | { kind: "hr" };

function parse(md: string): Block[] {
  const lines = md.replace(/\r\n/g, "\n").split("\n");
  const out: Block[] = [];
  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    const t = line.trim();
    if (!t) {
      i++;
      continue;
    }
    const box = t.match(/^:::(\w+)\s*(.*)$/);
    if (box) {
      const inner: string[] = [];
      i++;
      while (i < lines.length && lines[i].trim() !== ":::") inner.push(lines[i++]);
      i++;
      out.push({ kind: "box", variant: box[1], title: box[2] || null, blocks: parse(inner.join("\n")) });
      continue;
    }
    if (t === "---") {
      out.push({ kind: "hr" });
      i++;
      continue;
    }
    if (t.startsWith("### ")) {
      out.push({ kind: "h3", text: t.slice(4) });
      i++;
      continue;
    }
    if (t.startsWith("## ")) {
      out.push({ kind: "h2", text: t.slice(3) });
      i++;
      continue;
    }
    const img = t.match(/^!\[([^\]]*)\]\((\S+?)(?:\s+"([^"]*)")?\)$/);
    if (img) {
      const [caption, credit, license, source] = (img[3] ?? "").split("||");
      out.push({ kind: "img", alt: img[1], src: img[2], caption, credit, license, source });
      i++;
      continue;
    }
    if (t.startsWith("|")) {
      const rows: string[][] = [];
      while (i < lines.length && lines[i].trim().startsWith("|")) {
        const cells = lines[i++].trim().replace(/^\||\|$/g, "").split("|").map((c) => c.trim());
        if (!cells.every((c) => /^:?-{2,}:?$/.test(c))) rows.push(cells);
      }
      out.push({ kind: "table", head: rows[0] ?? [], rows: rows.slice(1) });
      continue;
    }
    if (t.startsWith(">")) {
      const q: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith(">")) q.push(lines[i++].trim().replace(/^>\s?/, ""));
      const last = q[q.length - 1] ?? "";
      const cite = /^[—–-]\s/.test(last) ? last.replace(/^[—–-]\s/, "") : null;
      out.push({ kind: "quote", lines: (cite ? q.slice(0, -1) : q).filter(Boolean), cite });
      continue;
    }
    if (/^[-*]\s/.test(t)) {
      const items: string[] = [];
      while (i < lines.length && /^[-*]\s/.test(lines[i].trim())) items.push(lines[i++].trim().slice(2));
      out.push({ kind: "ul", items });
      continue;
    }
    if (/^\d+\.\s/.test(t)) {
      const items: string[] = [];
      while (i < lines.length && /^\d+\.\s/.test(lines[i].trim())) items.push(lines[i++].trim().replace(/^\d+\.\s/, ""));
      out.push({ kind: "ol", items });
      continue;
    }
    const para: string[] = [];
    while (i < lines.length) {
      const l = lines[i].trim();
      if (!l || /^(#{2,3}\s|>|:::|---$|!\[|[-*]\s|\d+\.\s|\|)/.test(l)) break;
      para.push(l);
      i++;
    }
    out.push({ kind: "p", text: para.join(" ") });
  }
  return out;
}

/** **negrito**, *itálico* e [link](https://...) */
function inline(text: string): ReactNode[] {
  const nodes: ReactNode[] = [];
  const re = /\*\*(.+?)\*\*|\*(.+?)\*|\[([^\]]+)\]\((https:\/\/[^)\s]+)\)/g;
  let last = 0;
  let m: RegExpExecArray | null;
  let k = 0;
  while ((m = re.exec(text))) {
    if (m.index > last) nodes.push(text.slice(last, m.index));
    if (m[1] !== undefined) nodes.push(<strong key={k++}>{inline(m[1])}</strong>);
    else if (m[2] !== undefined) nodes.push(<em key={k++}>{inline(m[2])}</em>);
    else
      nodes.push(
        <a key={k++} href={m[4]} target="_blank" rel="noopener noreferrer" className="underline decoration-gold-500 underline-offset-2">
          {m[3]}
        </a>,
      );
    last = m.index + m[0].length;
  }
  if (last < text.length) nodes.push(text.slice(last));
  return nodes;
}

export type EditorialTheme = "news" | "biblia" | "idiomas";

const BOX_STYLE: Record<string, string> = {
  reflexao: "border-l-4 border-wine bg-paper-2",
  resumo: "border-2 border-gold-500 bg-paper-2",
  licao: "border-l-4 border-gold-500 bg-paper-2",
  destaque: "border-l-4 border-navy-800 bg-paper-2",
  dialogo: "border border-paper-3 bg-[#fbf7ee]",
  fontes: "border-t border-paper-3 text-[15px] text-sepia",
  formula: "border border-navy-800/20 bg-navy-100/50 text-center font-serif text-navy-800",
};

function Blocks({ blocks }: { blocks: Block[] }) {
  return blocks.map((b, i) => {
    switch (b.kind) {
      case "h2":
        return (
          <h2 key={i} className="mt-12 mb-4 font-serif text-[1.55rem] leading-snug font-bold text-navy-800 first:mt-0 sm:text-3xl">
            {inline(b.text)}
          </h2>
        );
      case "h3":
        return (
          <h3 key={i} className="mt-8 mb-3 font-display text-xl leading-snug font-bold text-wine">
            {inline(b.text)}
          </h3>
        );
      case "p":
        return (
          <p key={i} className="my-4 text-[1.0625rem] leading-[1.75] sm:text-lg">
            {inline(b.text)}
          </p>
        );
      case "quote":
        return (
          <blockquote key={i} className="my-6 rounded-r-lg border-l-4 border-gold-500 bg-paper-2/80 px-5 py-4">
            {b.lines.map((l, j) => (
              <p key={j} className="font-serif text-[1.1rem] leading-relaxed text-navy-800 italic sm:text-xl">
                {inline(l)}
              </p>
            ))}
            {b.cite && <footer className="mt-2 text-sm font-semibold tracking-wide text-wine">— {b.cite}</footer>}
          </blockquote>
        );
      case "ul":
        return (
          <ul key={i} className="my-4 space-y-2 pl-1">
            {b.items.map((it, j) => (
              <li key={j} className="flex gap-3 text-[1.0625rem] leading-[1.7] sm:text-lg">
                <span aria-hidden className="mt-[0.7em] size-1.5 shrink-0 rotate-45 bg-gold-500" />
                <span>{inline(it)}</span>
              </li>
            ))}
          </ul>
        );
      case "ol":
        return (
          <ol key={i} className="my-4 space-y-2">
            {b.items.map((it, j) => (
              <li key={j} className="flex gap-3 text-[1.0625rem] leading-[1.7] sm:text-lg">
                <span className="min-w-6 font-serif font-bold text-gold-600">{j + 1}.</span>
                <span>{inline(it)}</span>
              </li>
            ))}
          </ol>
        );
      case "img":
        return (
          <figure key={i} className="my-8">
            {/* eslint-disable-next-line @next/next/no-img-element -- imagens editoriais externas com crédito e licença registrados */}
            <img src={b.src} alt={b.alt} loading="lazy" className="aspect-[16/9] w-full rounded-lg bg-paper-3 object-cover sepia-[.12]" />
            {(b.caption || b.credit) && (
              <figcaption className="mt-2 text-sm leading-snug text-sepia">
                {b.caption}
                {b.credit && (
                  <span className="block text-xs opacity-90">
                    {b.source ? (
                      <a href={b.source} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">
                        {b.credit}
                      </a>
                    ) : (
                      b.credit
                    )}
                    {b.license && ` · ${b.license}`}
                  </span>
                )}
              </figcaption>
            )}
          </figure>
        );
      case "box":
        return (
          <aside key={i} className={cn("my-8 rounded-lg px-5 py-5 sm:px-6", BOX_STYLE[b.variant] ?? BOX_STYLE.destaque)}>
            {b.title && <p className="mb-2 font-display text-sm font-bold tracking-[0.14em] text-wine uppercase">{b.title}</p>}
            <div className="[&>*:first-child]:mt-0 [&>*:last-child]:mb-0">
              <Blocks blocks={b.blocks} />
            </div>
          </aside>
        );
      case "table":
        return (
          <div key={i} className="my-6 overflow-x-auto rounded-lg border border-paper-3">
            <table className="w-full min-w-[28rem] border-collapse text-left text-[15px]">
              <thead className="bg-navy-800 text-white">
                <tr>
                  {b.head.map((h, j) => (
                    <th key={j} className="px-3 py-2 font-semibold">
                      {inline(h)}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {b.rows.map((r, j) => (
                  <tr key={j} className="border-t border-paper-3 odd:bg-white/60">
                    {r.map((c, k) => (
                      <td key={k} className="px-3 py-2 align-top tabular-nums">
                        {inline(c)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        );
      case "hr":
        return (
          <div key={i} aria-hidden className="my-10 flex items-center justify-center gap-3 text-gold-500">
            <span className="h-px w-16 bg-gold-500/60" /> ✦ <span className="h-px w-16 bg-gold-500/60" />
          </div>
        );
    }
  });
}

export function EditorialBody({ markdown, className }: { markdown: string; className?: string }) {
  return (
    <div className={cn("text-[#2a2118]", className)}>
      <Blocks blocks={parse(markdown)} />
    </div>
  );
}

/** Página em papel envelhecido, uma coluna de leitura, ocupando a área de conteúdo inteira. */
export function PaperPage({ children }: { children: ReactNode }) {
  return (
    <div className="paper-page -mx-4 -my-6 min-h-full bg-paper bg-[radial-gradient(ellipse_at_top,rgba(255,255,255,.35),transparent_60%)] px-4 py-8 sm:-mx-6 sm:px-6 lg:-mx-10 lg:-my-10 lg:px-10 lg:py-12">
      <article className="mx-auto max-w-[44rem]">{children}</article>
    </div>
  );
}

export function Masthead({ title, accent, lines }: { title: string; accent?: string; lines: string[] }) {
  return (
    <header className="masthead -mx-4 mb-8 bg-navy-800 px-5 py-6 text-center sm:mx-0 sm:rounded-xl">
      <p className="font-serif text-[1.7rem] font-black tracking-wide text-white sm:text-4xl">
        {title} {accent && <span className="text-gold-500">{accent}</span>}
      </p>
      <div className="mx-auto mt-2 h-px w-24 bg-gold-500/70" />
      {lines.map((l) => (
        <p key={l} className="mt-2 text-[11px] font-semibold tracking-[0.28em] text-gold-500 uppercase sm:text-xs">
          {l}
        </p>
      ))}
    </header>
  );
}
