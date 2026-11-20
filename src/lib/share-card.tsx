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

/** Card 1080×1350 (post do Instagram): frase em destaque, fonte e marca Aviks. */
export async function shareCard({ eyebrow, quote, source, accent }: { eyebrow: string; quote: string; source: string; accent: string }) {
  const icon = await logo();
  const size = quote.length > 170 ? 58 : quote.length > 110 ? 66 : 76;
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "90px 84px",
          background: `linear-gradient(160deg, #0b1a2b 0%, #10243a 45%, ${accent} 100%)`,
          color: "#ffffff",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 22 }}>
          {/* eslint-disable-next-line @next/next/no-img-element -- ImageResponse (Satori) só aceita <img> */}
          {icon && <img src={icon} width={84} height={84} style={{ borderRadius: 22 }} alt="" />}
          <div style={{ display: "flex", flexDirection: "column" }}>
            <span style={{ fontSize: 44, fontWeight: 800, letterSpacing: 2 }}>
              AVIKS
            </span>
            <span style={{ fontSize: 26, color: "#c5a15b", letterSpacing: 6, textTransform: "uppercase" }}>{eyebrow}</span>
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 36 }}>
          <span style={{ fontSize: 160, lineHeight: 0.6, color: "#c5a15b" }}>“</span>
          <span style={{ fontSize: size, lineHeight: 1.22, fontWeight: 700 }}>{quote}</span>
          <span style={{ width: 120, height: 6, background: "#c5a15b", borderRadius: 3 }} />
          <span style={{ fontSize: 34, color: "rgba(255,255,255,0.8)" }}>{source}</span>
        </div>

        <span style={{ fontSize: 28, color: "rgba(255,255,255,0.6)" }}>Aviks · Conhecimento é poder</span>
      </div>
    ),
    { width: 1080, height: 1350, headers: { "Cache-Control": "private, max-age=3600" } },
  );
}
