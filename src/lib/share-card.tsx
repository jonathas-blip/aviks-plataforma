import "server-only";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

/** Texto puro de um trecho em Markdown (sem marcação). */
export function plain(md: string | null | undefined) {
  return (md ?? "")
    .replace(/!\[[^\]]*\]\([^)]*\)/g, "")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/[*_`#>]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

/** Primeira frase (ou as primeiras, até ~max caracteres), terminando em ponto. */
export function firstSentences(text: string, max = 200) {
  const parts = text.match(/[^.!?]+[.!?]+/g) ?? [text];
  let out = "";
  for (const p of parts) {
    if ((out + p).length > max && out) break;
    out += p;
  }
  out = out.trim();
  return out.length > max + 40 ? `${out.slice(0, max).replace(/\s+\S*$/, "")}…` : out;
}

/** Primeiro versículo em destaque (bloco "> texto" seguido de "> — Referência"). */
export function firstVerse(md: string) {
  const m = md.match(/^> (?!—)(.+)\n> — (.+)$/m);
  return m ? { text: firstSentences(plain(m[1]), 230), ref: m[2].trim() } : null;
}

async function logo() {
  try {
    const buf = await readFile(join(process.cwd(), "public", "icons", "icon-192.png"));
    return `data:image/png;base64,${buf.toString("base64")}`;
  } catch {
    return null;
  }
}

export type ShareFormat = "post" | "story";
export const shareFormat = (req: Request): ShareFormat => (new URL(req.url).searchParams.get("formato") === "story" ? "story" : "post");

/**
 * Imagem para o Instagram. "post" = 1080×1350 (4:5) e "story" = 1080×1920 (9:16).
 * Tudo o que importa (marca, frase e fonte) fica num bloco centralizado: o Instagram recorta o post em quadrado
 * na prévia/grade e cobre o topo e o rodapé dos Stories com os botões, então nada essencial vai para as bordas.
 */
export async function shareCard({ eyebrow, quote, source, accent, format = "post" }: { eyebrow: string; quote: string; source: string; accent: string; format?: ShareFormat }) {
  const icon = await logo();
  const story = format === "story";
  const n = quote.length;
  const size = story ? (n > 190 ? 60 : n > 130 ? 68 : n > 90 ? 76 : 84) : n > 190 ? 48 : n > 140 ? 54 : n > 100 ? 60 : 68;
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          padding: story ? "280px 90px" : "120px 96px",
          background: `linear-gradient(160deg, #0b1a2b 0%, #10243a 45%, ${accent} 100%)`,
          color: "#ffffff",
          textAlign: "center",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
          {/* eslint-disable-next-line @next/next/no-img-element -- ImageResponse (Satori) só aceita <img> */}
          {icon && <img src={icon} width={story ? 76 : 64} height={story ? 76 : 64} style={{ borderRadius: 18 }} alt="" />}
          <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-start" }}>
            <span style={{ fontSize: story ? 40 : 34, fontWeight: 800, letterSpacing: 2 }}>AVIKS</span>
            <span style={{ fontSize: story ? 24 : 20, color: "#c5a15b", letterSpacing: 5, textTransform: "uppercase" }}>{eyebrow}</span>
          </div>
        </div>

        <span style={{ marginTop: story ? 70 : 44, fontSize: story ? 150 : 120, lineHeight: 0.5, height: story ? 70 : 56, color: "#c5a15b" }}>“</span>
        <span style={{ marginTop: story ? 20 : 12, fontSize: size, lineHeight: 1.25, fontWeight: 700, display: "flex", justifyContent: "center" }}>{quote}</span>
        <span style={{ marginTop: story ? 56 : 40, width: 110, height: 6, background: "#c5a15b", borderRadius: 3 }} />
        <span style={{ marginTop: story ? 32 : 24, fontSize: story ? 34 : 28, color: "rgba(255,255,255,0.85)", maxWidth: 860 }}>{source}</span>
        <span style={{ marginTop: story ? 90 : 50, fontSize: story ? 26 : 22, color: "rgba(255,255,255,0.6)" }}>Aviks · Conhecimento é poder</span>
      </div>
    ),
    { width: 1080, height: story ? 1920 : 1350, headers: { "Cache-Control": "private, max-age=3600" } },
  );
}
