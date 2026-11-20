/**
 * Leitura Diária: dia com a meta de páginas cumprida = estrela de leitura (READING_COINS Vicoins;
 * espelha public.reading_coins, migration 20261118000100). Meta sugerida: 10 páginas por dia.
 */
export const READING_COINS = 2;
export const SUGGESTED_GOAL = 10;
export const READING_STAR = { label: "Estrela de leitura", fill: "#a78bfa", stroke: "#6d28d9" };

/** Capa simples quando não há imagem: cor estável a partir do título. */
export function fallbackCover(title: string) {
  const palette = [
    ["#1d3f63", "#c5a15b"],
    ["#7a2232", "#f4ecdb"],
    ["#2f6b4f", "#e9f8ef"],
    ["#4b2fa0", "#ede9fe"],
    ["#8a6a2f", "#fff7e6"],
    ["#0f5132", "#d1fae5"],
  ];
  let h = 0;
  for (const c of title) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  const [bg, fg] = palette[h % palette.length];
  return { bg, fg };
}
