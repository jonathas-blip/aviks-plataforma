import { useId, type ReactNode } from "react";
import {
  BODY_COLORS,
  FULL_OUTFITS,
  HAIR_COLORS,
  STARS,
  type AvatarLook,
  type Hair,
  type Tier,
} from "@/lib/gamificacao/catalogo";
import { cn } from "@/lib/cn";
import { GREEN_STAR } from "@/lib/gamificacao/treinos";
import { READING_STAR } from "@/lib/gamificacao/leitura";
import type { Expression } from "@/lib/gamificacao/pet";

/** Estrela do calendário (ouro, prata, bronze ou azul); sem tier = contorno vazio. */
export function StarIcon({
  tier,
  className,
  title,
}: {
  tier: Tier | "verde" | "leitura" | null;
  className?: string;
  title?: string;
}) {
  const s = tier === "verde" ? GREEN_STAR : tier === "leitura" ? READING_STAR : tier ? STARS[tier] : null;
  return (
    <svg
      viewBox="0 0 24 24"
      className={cn("size-6", className)}
      role="img"
      aria-label={title ?? s?.label ?? "Sem estrela"}
    >
      <path
        d="M12 2.2l2.95 6.1 6.7.9-4.9 4.6 1.2 6.6L12 17.2l-5.95 3.2 1.2-6.6-4.9-4.6 6.7-.9z"
        fill={s ? s.fill : "none"}
        stroke={s ? s.stroke : "currentColor"}
        strokeWidth={s ? 1.2 : 1.4}
        strokeLinejoin="round"
        opacity={s ? 1 : 0.35}
      />
      {s && (
        <path
          d="M9.2 8.6l1.3-2.4"
          stroke="#fff"
          strokeOpacity=".7"
          strokeWidth="1.2"
          strokeLinecap="round"
        />
      )}
    </svg>
  );
}

// ---------------------------------------------------------------------------
// Vicks: um ser de geleia, criado para a Aviks. Coordenadas centradas no corpo.
// Tela: x −100…100, y −110…112. Corpo alto o bastante para as roupas ficarem abaixo do rosto.
// ---------------------------------------------------------------------------
const VB = { x: -100, y: -110, w: 200, h: 222 };
// Corpinho mais cheio, com a base reta para a calça. Cabeça e tronco ficam LIFT acima (perninhas mais longas à mostra).
const BODY =
  "M-50 24 C-56 -12 -36 -52 0 -52 C38 -52 56 -12 52 24 C56 50 60 78 48 90 C36 100 -36 100 -48 90 C-60 78 -56 50 -50 24Z";
const LIFT = 18;
/** Cintura (coordenadas do tronco): a blusa vai até aqui e a calça começa aqui. */
const WAIST = 78;
const INK = "#1d2b44";

/** Escurece (k < 1) ou clareia (k > 1) uma cor hexadecimal. */
function tone(hex: string, k: number) {
  const n = parseInt(hex.slice(1), 16);
  const f = (v: number) =>
    Math.max(
      0,
      Math.min(255, Math.round(k > 1 ? v + (255 - v) * (k - 1) : v * k)),
    );
  return `#${[(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => f(v).toString(16).padStart(2, "0")).join("")}`;
}

const starPoints = (cx: number, cy: number, r: number, inner = 0.45) =>
  Array.from({ length: 10 }, (_, i) => {
    const a = (Math.PI / 5) * i - Math.PI / 2;
    const rr = i % 2 ? r * inner : r;
    return `${(cx + rr * Math.cos(a)).toFixed(1)},${(cy + rr * Math.sin(a)).toFixed(1)}`;
  }).join(" ");

function Lg({
  id,
  from,
  to,
  x2 = 0,
  y2 = 1,
}: {
  id: string;
  from: string;
  to: string;
  x2?: number;
  y2?: number;
}) {
  return (
    <linearGradient id={id} x1="0" y1="0" x2={x2} y2={y2}>
      <stop offset="0" stopColor={from} />
      <stop offset="1" stopColor={to} />
    </linearGradient>
  );
}

// ---------------------------------------------------------------------------
// Cabelos: cada penteado tem uma parte de trás (atrás do corpo) e uma da frente.
// ---------------------------------------------------------------------------
type HairPaint = { h: string; o: string; l: string };

const CURL_CAP = [
  [-44, -16],
  [-38, -38],
  [-20, -54],
  [2, -60],
  [24, -54],
  [40, -38],
  [45, -16],
];
const CURL_SIDES = [
  [-54, -24],
  [-60, 0],
  [-58, 24],
  [-50, 42],
  [54, -24],
  [60, 0],
  [58, 24],
  [50, 42],
];
const CURL_FILL =
  "M-40 -18 L-34 -36 L-18 -50 L2 -55 L22 -50 L36 -36 L41 -18 L28 -26 L0 -32 L-28 -26Z";

function Curls({ pts, r, p }: { pts: number[][]; r: number; p: HairPaint }) {
  return (
    <g>
      {pts.map(([x, y]) => (
        <circle key={`o${x},${y}`} cx={x} cy={y} r={r + 2.5} fill={p.o} />
      ))}
      {pts.map(([x, y]) => (
        <circle key={`f${x},${y}`} cx={x} cy={y} r={r} fill={p.h} />
      ))}
      {pts.map(([x, y]) => (
        <path
          key={`l${x},${y}`}
          d={`M${x - 4} ${y - 4} a5 5 0 1 1 6 4`}
          stroke={p.l}
          strokeWidth="2.4"
          fill="none"
          strokeLinecap="round"
        />
      ))}
    </g>
  );
}

const FRINGE_GIRL =
  "M-53 -6 C-57 -42 -28 -63 0 -63 C28 -63 57 -42 53 -6 Q48 -16 42 -19 Q38 -14 33 -13 Q30 -20 24 -24 Q18 -16 12 -14 Q10 -22 4 -26 Q-2 -18 -8 -15 Q-10 -22 -16 -25 Q-22 -16 -30 -14 Q-32 -20 -38 -22 Q-46 -16 -53 -6Z";
const WAVES =
  "M-50 -10 C-62 6 -48 18 -58 32 C-64 42 -54 54 -44 48 C-40 36 -46 22 -40 10 C-38 0 -40 -6 -42 -12Z M50 -10 C62 6 48 18 58 32 C64 42 54 54 44 48 C40 36 46 22 40 10 C38 0 40 -6 42 -12Z";

function hairParts(
  hair: Hair,
  p: HairPaint,
): { back: ReactNode; front: ReactNode } {
  const stroke = {
    stroke: p.o,
    strokeWidth: 2.5,
    strokeLinejoin: "round" as const,
  };
  const lines = (d: string) => (
    <path
      d={d}
      stroke={p.l}
      strokeWidth="2.2"
      fill="none"
      strokeLinecap="round"
    />
  );
  const shine = (
    <path
      d="M-28 -50 C-12 -57 10 -57 26 -50"
      stroke="#fff"
      strokeWidth="4"
      fill="none"
      strokeLinecap="round"
      opacity=".28"
    />
  );
  const girlFringe = (
    <>
      <path d={FRINGE_GIRL} fill={p.h} {...stroke} />
      {lines(
        "M-14 -56 Q-14 -40 -16 -28 M6 -58 Q6 -42 4 -30 M24 -54 Q24 -40 24 -28",
      )}
    </>
  );
  const waves = (
    <>
      <path d={WAVES} fill={p.h} {...stroke} />
      {lines("M-48 0 C-54 12 -48 24 -52 36 M48 0 C54 12 48 24 52 36")}
    </>
  );
  const curlCap = (
    <>
      <Curls pts={CURL_CAP} r={13.5} p={p} />
      <path d={CURL_FILL} fill={p.h} />
    </>
  );
  const CAP = "M-51 -2 C-56 -40 -28 -62 0 -62 C30 -62 56 -40 51 -2 C40 -22 20 -30 0 -30 C-20 -30 -40 -22 -51 -2Z";
  const shaved = <path d="M-47 -8 C-51 -36 -26 -54 0 -54 C26 -54 51 -36 47 -8 C36 -22 18 -27 0 -27 C-18 -27 -36 -22 -47 -8Z" fill={p.h} opacity=".45" />;
  const longBack = (
    <path d="M-60 -20 C-62 -60 -30 -74 0 -74 C30 -74 62 -60 60 -20 L62 58 Q48 66 38 52 L-38 52 Q-48 66 -62 58Z" fill={p.h} {...stroke} />
  );
  switch (hair) {
    // ---------- Menino ----------
    case "espetado":
      return {
        back: null,
        front: (
          <>
            <path
              d="M-52 -4 L-64 -28 L-46 -34 L-58 -60 L-30 -52 L-26 -86 L-6 -62 L8 -94 L18 -62 L44 -82 L38 -52 L64 -54 L50 -30 L62 -10 L46 -14 C40 -24 24 -30 0 -32 C-22 -30 -40 -22 -52 -4Z"
              fill={p.h}
              {...stroke}
            />
            {lines("M-26 -50 L-14 -38 M8 -60 L6 -42 M30 -54 L22 -40")}
            {shine}
          </>
        ),
      };
    case "moicano":
      return {
        back: null,
        front: (
          <>
            {shaved}
            <path d="M-14 -56 C-20 -78 -8 -100 2 -106 C10 -98 22 -78 14 -56 C8 -50 -8 -50 -14 -56Z" fill={p.h} {...stroke} />
            {lines("M0 -98 L0 -60 M-8 -84 L-6 -62 M8 -84 L6 -62")}
          </>
        ),
      };
    case "undercut":
      return {
        back: null,
        front: (
          <>
            {shaved}
            <path d="M-46 -22 C-52 -54 -22 -72 8 -70 C36 -68 56 -52 52 -30 C46 -40 32 -44 14 -42 C-6 -40 -30 -34 -46 -22Z" fill={p.h} {...stroke} />
            {lines("M-30 -50 C-10 -62 20 -62 40 -50 M-36 -36 C-14 -48 16 -50 44 -40")}
            {shine}
          </>
        ),
      };
    case "afro":
      return {
        back: <circle cx="0" cy="-40" r="72" fill={p.h} stroke={p.o} strokeWidth="2.5" />,
        front: (
          <>
            <path d="M-54 -6 C-58 -30 -46 -48 -26 -54 C-8 -48 8 -48 26 -54 C46 -48 58 -30 54 -6 C44 -24 24 -32 0 -32 C-24 -32 -44 -24 -54 -6Z" fill={p.h} {...stroke} />
            {lines("M-40 -70 q6 -6 12 0 M24 -80 q6 -6 12 0 M-8 -92 q6 -6 12 0 M44 -52 q6 -6 12 0 M-58 -44 q6 -6 12 0")}
          </>
        ),
      };
    case "dreads":
      return {
        back: (
          <g fill={p.h} stroke={p.o} strokeWidth="2.5">
            {[-62, -52, -42, 42, 52, 62].map((x, i) => (
              <rect key={x} x={x - 5} y={-34 + (i % 2) * 6} width="10" height={58 - (i % 3) * 8} rx="5" />
            ))}
          </g>
        ),
        front: (
          <>
            <path d={CAP} fill={p.h} {...stroke} />
            {lines("M-36 -52 L-30 -34 M-14 -60 L-12 -34 M8 -60 L8 -34 M30 -54 L26 -34")}
          </>
        ),
      };
    case "samurai":
      return {
        back: (
          <>
            <circle cx="0" cy="-78" r="13" fill={p.h} stroke={p.o} strokeWidth="2.5" />
            <rect x="-9" y="-68" width="18" height="6" rx="3" fill="#b42318" stroke={INK} strokeWidth="2" />
          </>
        ),
        front: (
          <>
            <path d={CAP} fill={p.h} {...stroke} />
            {lines("M-40 -30 C-30 -50 -12 -60 0 -62 M40 -30 C30 -50 12 -60 0 -62")}
            {shine}
          </>
        ),
      };
    case "tigela":
      return {
        back: null,
        front: (
          <>
            <path d="M-57 -6 C-62 -50 -30 -68 0 -68 C30 -68 62 -50 57 -6 L57 -16 C40 -18 -40 -18 -57 -16Z" fill={p.h} {...stroke} />
            {lines("M-40 -18 L-38 -40 M-20 -18 L-18 -50 M0 -18 L0 -54 M20 -18 L18 -50 M40 -18 L38 -40")}
            {shine}
          </>
        ),
      };
    case "emo":
      return {
        back: null,
        front: (
          <>
            <path
              d="M-51 -2 C-56 -40 -28 -64 2 -64 C32 -64 56 -40 52 -2 C54 14 46 26 34 28 C30 10 18 -6 -4 -16 C-24 -24 -42 -16 -51 -2Z"
              fill={p.h}
              {...stroke}
            />
            {lines("M-4 -52 C14 -40 28 -18 32 14 M-22 -46 C-2 -36 14 -18 20 6")}
            {shine}
          </>
        ),
      };
    // ---------- Menina ----------
    case "chiquinhas":
      return {
        back: (
          <g fill={p.h} stroke={p.o} strokeWidth="2.5">
            <path d="M-50 -40 C-86 -40 -96 0 -84 40 C-80 54 -70 62 -62 58 C-74 30 -70 -6 -50 -22Z" />
            <path d="M50 -40 C86 -40 96 0 84 40 C80 54 70 62 62 58 C74 30 70 -6 50 -22Z" />
          </g>
        ),
        front: (
          <>
            {girlFringe}
            {shine}
            <circle cx="-50" cy="-36" r="7" fill="#ec4899" stroke={INK} strokeWidth="2" />
            <circle cx="50" cy="-36" r="7" fill="#ec4899" stroke={INK} strokeWidth="2" />
          </>
        ),
      };
    case "tranca":
      return {
        back: null,
        front: (
          <>
            {girlFringe}
            <g fill={p.h} stroke={p.o} strokeWidth="2.5">
              {[
                [44, -6],
                [50, 8],
                [54, 22],
                [56, 36],
                [56, 50],
              ].map(([x, y]) => (
                <ellipse key={y} cx={x} cy={y} rx="10" ry="8" />
              ))}
            </g>
            <rect x="48" y="58" width="16" height="7" rx="3" fill="#e9c46a" stroke={INK} strokeWidth="2" />
            {shine}
          </>
        ),
      };
    case "liso-longo":
      return {
        back: longBack,
        front: (
          <>
            {girlFringe}
            {lines("M-52 -4 L-56 40 M52 -4 L56 40")}
            {shine}
          </>
        ),
      };
    case "hime":
      return {
        back: longBack,
        front: (
          <>
            <path d="M-52 -14 C-56 -48 -28 -66 0 -66 C28 -66 56 -48 52 -14 L52 -18 C30 -20 -30 -20 -52 -18Z" fill={p.h} {...stroke} />
            <path d="M-56 -16 L-44 -16 L-44 30 L-56 30Z M56 -16 L44 -16 L44 30 L56 30Z" fill={p.h} {...stroke} />
            {lines("M-30 -20 L-30 -46 M0 -20 L0 -54 M30 -20 L30 -46")}
            {shine}
          </>
        ),
      };
    case "coque-duplo":
      return {
        back: (
          <g fill={p.h} stroke={p.o} strokeWidth="2.5">
            <circle cx="-42" cy="-62" r="17" />
            <circle cx="42" cy="-62" r="17" />
          </g>
        ),
        front: (
          <>
            {girlFringe}
            {lines("M-50 -66 q8 -8 16 0 M34 -66 q8 -8 16 0")}
            {shine}
          </>
        ),
      };
    case "afro-puff":
      return {
        back: <circle cx="0" cy="-84" r="28" fill={p.h} stroke={p.o} strokeWidth="2.5" />,
        front: (
          <>
            <path d={CAP} fill={p.h} {...stroke} />
            <rect x="-14" y="-62" width="28" height="7" rx="3.5" fill="#f2c94c" stroke={INK} strokeWidth="2" />
            {lines("M-14 -98 q6 -6 12 0 M6 -92 q6 -6 12 0")}
          </>
        ),
      };
    case "pixie":
      return {
        back: null,
        front: (
          <>
            <path
              d="M-51 -6 C-56 -42 -26 -64 2 -62 C32 -62 56 -40 50 -8 C40 -18 26 -26 10 -22 C-2 -30 -20 -30 -30 -22 C-40 -22 -46 -14 -51 -6Z"
              fill={p.h}
              {...stroke}
            />
            {lines("M-20 -50 C-8 -40 4 -30 10 -24 M8 -54 C20 -44 30 -32 36 -20")}
            <circle cx="38" cy="-30" r="5" fill="#ec4899" stroke={INK} strokeWidth="1.5" />
            {shine}
          </>
        ),
      };
    case "rabo-alto":
      return {
        back: (
          <path
            d="M8 -68 C40 -100 82 -84 76 -42 C72 -18 64 4 54 16 C58 -10 58 -36 42 -50 C32 -58 20 -62 8 -62Z"
            fill={p.h}
            stroke={p.o}
            strokeWidth="2.5"
          />
        ),
        front: (
          <>
            {girlFringe}
            <rect x="0" y="-74" width="16" height="10" rx="4" fill="#ec4899" stroke={INK} strokeWidth="2" transform="rotate(-30 8 -69)" />
            {shine}
          </>
        ),
      };
    case "volumoso":
      return {
        back: (
          <>
            <Curls pts={CURL_SIDES} r={18} p={p} />
            <Curls
              pts={[
                [-64, 50],
                [64, 50],
                [-36, -62],
                [36, -62],
              ]}
              r={16}
              p={p}
            />
          </>
        ),
        front: curlCap,
      };
    case "repartido":
      return {
        back: null,
        front: (
          <>
            <path
              d="M-51 -2 C-56 -40 -28 -62 0 -62 C30 -62 56 -40 51 -2 C46 -20 32 -30 16 -30 Q6 -34 2 -46 Q-2 -34 -12 -30 C-30 -30 -46 -20 -51 -2Z"
              fill={p.h}
              {...stroke}
            />
            {lines(
              "M2 -60 L2 -48 M14 -54 Q30 -44 40 -24 M-10 -54 Q-26 -44 -38 -24",
            )}
            {shine}
          </>
        ),
      };
    case "topete":
      return {
        back: null,
        front: (
          <>
            <path
              d="M-51 -4 C-56 -34 -40 -54 -16 -58 C-14 -80 8 -94 32 -86 C48 -80 54 -66 46 -56 C54 -44 56 -24 51 -4 C46 -22 32 -34 12 -36 C-10 -38 -34 -28 -51 -4Z"
              fill={p.h}
              {...stroke}
            />
            {lines("M-12 -58 C-6 -74 10 -84 28 -80 M-2 -50 C6 -66 22 -72 38 -66 M-30 -44 Q-20 -52 -8 -54")}
            <path d="M-6 -76 C4 -86 18 -88 30 -84" stroke="#fff" strokeOpacity=".35" strokeWidth="4" fill="none" strokeLinecap="round" />
          </>
        ),
      };
    case "careca":
      return {
        back: null,
        front: <ellipse cx="-20" cy="-44" rx="12" ry="5" fill="#fff" opacity=".35" transform="rotate(-28 -20 -44)" />,
      };
    case "cachos":
      return { back: null, front: curlCap };
    case "cachos-longos":
      return { back: <Curls pts={CURL_SIDES} r={14} p={p} />, front: curlCap };
    case "chanel":
      return {
        back: (
          <path
            d="M-64 -14 C-66 -52 -32 -72 0 -72 C32 -72 66 -52 64 -14 C64 6 60 18 52 24 Q42 28 40 18 L-40 18 Q-42 28 -52 24 C-60 18 -64 6 -64 -14Z"
            fill={p.h}
            {...stroke}
          />
        ),
        front: (
          <>
            <path
              d="M-53 -8 C-60 4 -60 16 -52 22 Q-44 25 -42 17 C-45 8 -45 0 -42 -10Z M53 -8 C60 4 60 16 52 22 Q44 25 42 17 C45 8 45 0 42 -10Z"
              fill={p.h}
              {...stroke}
            />
            {girlFringe}
            {shine}
          </>
        ),
      };
    case "ondas":
      return {
        back: null,
        front: (
          <>
            {girlFringe}
            {waves}
            {shine}
          </>
        ),
      };
    case "rabo":
      return {
        back: (
          <>
            <path
              d="M36 -50 C66 -62 88 -36 82 -4 C78 16 70 30 60 36 C66 18 68 0 62 -14 C58 -26 50 -36 38 -40Z"
              fill={p.h}
              {...stroke}
            />
            {lines("M50 -46 C70 -46 78 -26 74 -6 M44 -40 C60 -36 66 -18 66 4")}
          </>
        ),
        front: (
          <>
            {girlFringe}
            {shine}
            <rect
              x="30"
              y="-54"
              width="14"
              height="10"
              rx="4"
              fill="#e9c46a"
              stroke={INK}
              strokeWidth="2"
              transform="rotate(-25 37 -49)"
            />
          </>
        ),
      };
    case "coque":
      return {
        back: (
          <>
            <circle cx="0" cy="-70" r="14" fill={p.h} {...stroke} />
            {lines("M-7 -75 q7 -5 14 0")}
          </>
        ),
        front: (
          <>
            {girlFringe}
            {waves}
            {shine}
            <rect
              x="-8"
              y="-60"
              width="16"
              height="7"
              rx="3"
              fill="#e9c46a"
              stroke={INK}
              strokeWidth="2"
            />
          </>
        ),
      };
    default: // mechas
      return {
        back: null,
        front: (
          <>
            <path
              d="M-51 -2 C-56 -40 -28 -62 0 -62 C30 -62 56 -40 51 -4 C48 -14 44 -22 40 -26 Q36 -18 30 -13 Q28 -24 22 -30 Q16 -22 8 -17 Q8 -26 0 -32 Q-8 -22 -18 -15 Q-18 -24 -24 -30 Q-32 -18 -42 -8 Q-48 -6 -51 -2Z"
              fill={p.h}
              {...stroke}
            />
            {lines(
              "M14 -56 Q22 -40 30 -20 M-4 -58 Q2 -40 6 -24 M-22 -54 Q-20 -38 -18 -22",
            )}
            {shine}
          </>
        ),
      };
  }
}

/** Aba dos chapéus na linha do cabelo (y) e escala, conforme o volume do penteado. */
const HAT: Record<Hair, { y: number; s: number }> = {
  mechas: { y: -32, s: 0.74 },
  repartido: { y: -32, s: 0.74 },
  topete: { y: -38, s: 0.78 },
  careca: { y: -28, s: 0.72 },
  espetado: { y: -40, s: 0.84 },
  moicano: { y: -34, s: 0.76 },
  undercut: { y: -36, s: 0.76 },
  afro: { y: -56, s: 1.05 },
  dreads: { y: -32, s: 0.8 },
  samurai: { y: -32, s: 0.74 },
  tigela: { y: -36, s: 0.82 },
  emo: { y: -32, s: 0.76 },
  chiquinhas: { y: -32, s: 0.76 },
  tranca: { y: -32, s: 0.74 },
  "liso-longo": { y: -36, s: 0.84 },
  hime: { y: -34, s: 0.8 },
  "coque-duplo": { y: -40, s: 0.86 },
  "afro-puff": { y: -32, s: 0.74 },
  pixie: { y: -32, s: 0.74 },
  "rabo-alto": { y: -34, s: 0.76 },
  volumoso: { y: -40, s: 0.9 },
  cachos: { y: -36, s: 0.8 },
  "cachos-longos": { y: -36, s: 0.82 },
  chanel: { y: -36, s: 0.84 },
  ondas: { y: -32, s: 0.74 },
  rabo: { y: -32, s: 0.74 },
  coque: { y: -34, s: 0.76 },
};
/** Ajuste por chapéu: alguns ficam no alto da cabeça (coroa, cartola, tiara). */
const HAT_FIT: Record<string, { dy: number; ds: number }> = {
  "coroa-estrela": { dy: -16, ds: 0.95 },
  cartola: { dy: -14, ds: 0.95 },
  "tiara-rena": { dy: -8, ds: 1 },
  "faixa-luta": { dy: 8, ds: 0.98 },
  testeira: { dy: 8, ds: 0.98 },
  "faixa-cabelo": { dy: 4, ds: 0.98 },
  viseira: { dy: 0, ds: 0.98 },
  // Bonés grandes: copa funda, cobrem mais a cabeça.
  "bone-preto": { dy: 15, ds: 1.12 },
  "bone-branco": { dy: 15, ds: 1.12 },
  "bone-tricolor": { dy: 15, ds: 1.12 },
  "bone-verde": { dy: 15, ds: 1.12 },
  "bone-alvinegro": { dy: 15, ds: 1.12 },
  "bone-listrado-pb": { dy: 15, ds: 1.12 },
};

const LINE = { stroke: INK, strokeWidth: 2.6, fill: "none", strokeLinecap: "round" as const };

/** Rosto do Vicks. `expr` muda sobrancelhas, olhos e boca (bichinho virtual). */
function Face({ girl, blink, expr = "normal" }: { girl: boolean; blink?: boolean; expr?: Expression }) {
  const brows =
    expr === "triste" || expr === "doente" || expr === "fome" || expr === "machucado"
      ? "M-23 -7 Q-15 -9 -7 -14 M7 -14 Q15 -9 23 -7"
      : expr === "entediado" || expr === "sono"
        ? "M-23 -8 L-7 -8 M7 -8 L23 -8"
        : "M-23 -9 Q-15 -13 -7 -9 M7 -9 Q15 -13 23 -9";
  const arcs = expr === "feliz" || expr === "remedio" || expr === "comendo";
  const closed = expr === "dormindo";
  const half = expr === "sono" || expr === "entediado" || expr === "doente";
  const look = expr === "entediado" ? 3 : 0;
  // Menina: bochechas mais rosadas e maiores, boca rosinha, sobrancelha fina e cílios. Menino: sobrancelha mais grossa.
  const cheek = expr === "doente" ? "#7cb342" : girl ? "#ff5c9a" : "#ff6f91";
  const blush = (expr === "feliz" ? 0.25 : 0) + (girl ? 0.55 : 0.32);
  return (
    <g>
      <path d={brows} {...LINE} strokeWidth={girl ? 2 : 3.3} />
      {[-14, 14].map((x) =>
        expr === "machucado" && x > 0 ? (
          // olhinho apertado de dor ( > )
          <path key={x} d={`M${x - 7} -1 L${x + 6} 6 L${x - 7} 13`} {...LINE} strokeWidth={3.2} />
        ) : arcs ? (
          <path key={x} d={`M${x - 8} 9 Q${x} -3 ${x + 8} 9`} {...LINE} strokeWidth={3.2} />
        ) : closed ? (
          <path key={x} d={`M${x - 8} 6 Q${x} 13 ${x + 8} 6`} {...LINE} strokeWidth={3} />
        ) : half ? (
          <g key={x}>
            <path d={`M${x - 8.5} 6 A8.5 10.5 0 0 0 ${x + 8.5} 6 Z`} fill={INK} />
            <path d={`M${x - 9.5} 6 L${x + 9.5} 6`} {...LINE} strokeWidth={3} />
            <circle cx={x + 2 + look} cy="10" r="2.2" fill="#fff" />
          </g>
        ) : (
          <g key={x} className={blink ? "vicks-blink" : undefined}>
            <ellipse cx={x} cy="6" rx="8.5" ry="10.5" fill={INK} />
            <circle cx={x + 3} cy="2" r={expr === "triste" ? 4 : 3.3} fill="#fff" />
            <circle cx={x - 2} cy="10" r="1.4" fill="#fff" />
          </g>
        ),
      )}
      {[-29, 29].map((cx) => (
        <g key={cx}>
          <ellipse cx={cx} cy="18" rx={girl ? 8.5 : 7} ry={girl ? 5 : 4} fill={cheek} opacity={blush} />
          {girl && expr !== "doente" && <circle cx={cx + 3} cy="16" r="1.4" fill="#fff" opacity=".8" />}
        </g>
      ))}
      <Mouth expr={expr} girl={girl} />
      {girl && (
        <path
          d="M-23 6 l-5 -3 M-22 2 l-3 -5 M23 6 l5 -3 M22 2 l3 -5"
          stroke={INK}
          strokeWidth="2"
          strokeLinecap="round"
        />
      )}
    </g>
  );
}

function Mouth({ expr, girl }: { expr: Expression; girl: boolean }) {
  switch (expr) {
    case "feliz":
    case "remedio":
      return (
        <g>
          <path d="M-11 20 Q1 38 13 20 Z" fill={INK} stroke={INK} strokeWidth="2" strokeLinejoin="round" />
          <ellipse cx="1" cy="28" rx="5" ry="2.8" fill="#ff8fa3" />
        </g>
      );
    case "fome":
      return (
        <g>
          <ellipse cx="1" cy="25" rx="6" ry="7" fill={INK} />
          {/* baba escorrendo */}
          <path d="M6 29 q3 4 0 7 q-3 -3 0 -7" fill="#9fd8ff" stroke="#5aa9e6" strokeWidth="1">
            <animateTransform attributeName="transform" type="translate" values="0 0; 0 7; 0 0" dur="1.8s" repeatCount="indefinite" />
            <animate attributeName="opacity" values="1;1;0;0;1" dur="1.8s" repeatCount="indefinite" />
          </path>
        </g>
      );
    case "comendo":
      return (
        <ellipse cx="1" cy="25" rx="7" ry="3" fill={INK}>
          <animate attributeName="ry" values="2;6;2" dur="0.45s" repeatCount="indefinite" />
        </ellipse>
      );
    case "sono":
      return (
        <ellipse cx="1" cy="26" rx="6" ry="3" fill={INK}>
          <animate attributeName="ry" values="2.5;2.5;9;9;2.5" keyTimes="0;0.4;0.6;0.85;1" dur="3.5s" repeatCount="indefinite" />
        </ellipse>
      );
    case "dormindo":
      return <ellipse cx="1" cy="25" rx="3.5" ry="2.8" fill={INK} />;
    case "entediado":
      return <path d="M-6 25 L10 23" {...LINE} />;
    case "triste":
    case "machucado":
      return <path d="M-8 28 Q1 19 10 28" {...LINE} />;
    case "doente":
      return <path d="M-10 25 q2.5 -3 5 0 t5 0 t5 0 t5 0" {...LINE} />;
    default:
      return girl ? (
        <path d="M-7 22 Q1 30 9 22 Q1 26 -7 22 Z" fill="#e8577f" stroke="#c2185b" strokeWidth="2.2" strokeLinejoin="round" />
      ) : (
        <path d="M-8 22 Q1 30 10 22" {...LINE} />
      );
  }
}

/** Efeitos em volta do Vicks conforme o humor (Zzz, corações, balão de pensamento, lágrima, suor…). */
function MoodFx({ expr, treat }: { expr: Expression; treat?: string }) {
  const float = (i: number, dur = 2.4) => (
    <>
      <animateTransform attributeName="transform" type="translate" values="0 6; 0 -14" dur={`${dur}s`} begin={`${i * (dur / 3)}s`} repeatCount="indefinite" />
      <animate attributeName="opacity" values="0;1;1;0" dur={`${dur}s`} begin={`${i * (dur / 3)}s`} repeatCount="indefinite" />
    </>
  );
  const z = (x: number, y: number, size: number, i: number) => (
    <text key={i} x={x} y={y} fontSize={size} fontWeight="900" fontFamily="Arial, sans-serif" fill="#7d9bff" stroke="#fff" strokeWidth="1.2" paintOrder="stroke" opacity="0">
      Z{float(i, 3)}
    </text>
  );
  switch (expr) {
    case "dormindo":
      return <g>{[z(48, -46, 14, 0), z(62, -64, 18, 1), z(76, -84, 23, 2)]}</g>;
    case "sono":
      return <g>{[z(54, -52, 13, 0), z(68, -70, 16, 1)]}</g>;
    case "fome":
      return (
        <g>
          <circle cx="40" cy="-44" r="3" fill="#fff" stroke={INK} strokeWidth="1.5" />
          <circle cx="50" cy="-56" r="5" fill="#fff" stroke={INK} strokeWidth="1.5" />
          <g>
            <animateTransform attributeName="transform" type="translate" values="0 0; 0 -3; 0 0" dur="1.6s" repeatCount="indefinite" />
            <ellipse cx="70" cy="-80" rx="23" ry="18" fill="#fff" stroke={INK} strokeWidth="1.8" />
            <text x="70" y="-73" fontSize="20" textAnchor="middle">🍗</text>
          </g>
          {/* barriga roncando */}
          {[-1, 1].map((s, i) => (
            <path key={s} d={`M${s * 30} 60 q${s * 4} -3 ${s * 8} 0 t${s * 8} 0`} stroke="#f59e0b" strokeWidth="2.2" fill="none" strokeLinecap="round" opacity="0">
              <animate attributeName="opacity" values="0;1;0" dur="1.2s" begin={`${i * 0.3}s`} repeatCount="indefinite" />
            </path>
          ))}
        </g>
      );
    case "triste":
      return (
        <g>
          <path d="M-20 16 q4 6 0 9 q-4 -3 0 -9" fill="#9fd8ff" stroke="#5aa9e6" strokeWidth="1">
            <animateTransform attributeName="transform" type="translate" values="0 0; 0 22" dur="1.6s" repeatCount="indefinite" />
            <animate attributeName="opacity" values="1;1;0" dur="1.6s" repeatCount="indefinite" />
          </path>
          <g>
            <animateTransform attributeName="transform" type="translate" values="-3 0; 3 0; -3 0" dur="4s" repeatCount="indefinite" />
            <ellipse cx="62" cy="-86" rx="18" ry="10" fill="#9aa5b8" />
            <circle cx="52" cy="-90" r="9" fill="#9aa5b8" />
            <circle cx="70" cy="-94" r="11" fill="#9aa5b8" />
            {[50, 60, 70].map((x, i) => (
              <path key={x} d={`M${x} -76 l-2 7`} stroke="#5aa9e6" strokeWidth="2" strokeLinecap="round">
                <animateTransform attributeName="transform" type="translate" values="0 0; -1 8" dur="0.7s" begin={`${i * 0.2}s`} repeatCount="indefinite" />
                <animate attributeName="opacity" values="1;0" dur="0.7s" begin={`${i * 0.2}s`} repeatCount="indefinite" />
              </path>
            ))}
          </g>
        </g>
      );
    case "entediado":
      return (
        <g>
          <rect x="44" y="-92" width="44" height="24" rx="12" fill="#fff" stroke={INK} strokeWidth="1.8" />
          <circle cx="44" cy="-62" r="3" fill="#fff" stroke={INK} strokeWidth="1.5" />
          {[56, 66, 76].map((x, i) => (
            <circle key={x} cx={x} cy="-80" r="3.2" fill={INK}>
              <animate attributeName="opacity" values="0.2;1;0.2" dur="1.5s" begin={`${i * 0.25}s`} repeatCount="indefinite" />
            </circle>
          ))}
        </g>
      );
    case "doente":
      return (
        <g>
          {/* termômetro na boca */}
          <g transform="rotate(25 10 25)">
            <rect x="8" y="22" width="30" height="6" rx="3" fill="#fff" stroke={INK} strokeWidth="1.5" />
            <circle cx="38" cy="25" r="4.5" fill="#ef4444" stroke={INK} strokeWidth="1.5" />
            <rect x="20" y="24" width="16" height="2" fill="#ef4444" />
          </g>
          {[
            [-34, -22],
            [32, -28],
          ].map(([x, y], i) => (
            <path key={x} d={`M${x} ${y} q4 6 0 9 q-4 -3 0 -9`} fill="#bfe6ff" stroke="#5aa9e6" strokeWidth="1">
              <animateTransform attributeName="transform" type="translate" values="0 0; 0 12" dur="1.4s" begin={`${i * 0.7}s`} repeatCount="indefinite" />
              <animate attributeName="opacity" values="1;0" dur="1.4s" begin={`${i * 0.7}s`} repeatCount="indefinite" />
            </path>
          ))}
          <text x="66" y="-70" fontSize="18" textAnchor="middle">🤒</text>
        </g>
      );
    case "feliz":
    case "remedio":
      return (
        <g>
          {[
            [-62, -20, "♥", "#ff5c8a", 18],
            [62, -36, "♥", "#ff5c8a", 22],
            [70, -6, expr === "remedio" ? "✚" : "✦", expr === "remedio" ? "#10b981" : "#f2c94c", 16],
          ].map(([x, y, ch, color, size], i) => (
            <text key={i} x={x} y={y} fontSize={size} textAnchor="middle" fill={color as string} opacity="0">
              {ch}
              {float(i, 2.1)}
            </text>
          ))}
        </g>
      );
    case "machucado":
      return (
        <g>
          {/* esparadrapo em X na testa e estrelinhas de "ai!" girando */}
          <g transform="translate(-22 -22)">
            <rect x="-13" y="-4" width="26" height="8" rx="3" fill="#f5c9a0" stroke="#c99a6e" strokeWidth="1.2" transform="rotate(35)" />
            <rect x="-13" y="-4" width="26" height="8" rx="3" fill="#f5c9a0" stroke="#c99a6e" strokeWidth="1.2" transform="rotate(-35)" />
          </g>
          <g>
            <animateTransform attributeName="transform" type="rotate" values="0 0 -40; 360 0 -40" dur="3s" repeatCount="indefinite" />
            {[0, 120, 240].map((a) => (
              <text key={a} x={Math.cos((a * Math.PI) / 180) * 34} y={-40 + Math.sin((a * Math.PI) / 180) * 8} fontSize="11" textAnchor="middle" fill="#f2c94c" stroke={INK} strokeWidth=".6">
                ★
              </text>
            ))}
          </g>
        </g>
      );
    case "comendo":
      return treat ? (
        <text x="22" y="44" fontSize="22" textAnchor="middle">
          {treat}
          <animateTransform attributeName="transform" type="translate" values="0 0; -3 -3; 0 0" dur="0.45s" repeatCount="indefinite" />
        </text>
      ) : null;
    default:
      return null;
  }
}

const BODY_MOTION: Partial<Record<Expression, string>> = {
  feliz: "vicks-jump",
  remedio: "vicks-jump",
  doente: "vicks-shiver",
  machucado: "vicks-sway",
  triste: "vicks-sway",
  entediado: "vicks-sway",
  sono: "vicks-sway",
  dormindo: "vicks-breathe",
};

function Background({ slug, u }: { slug?: string; u: string }) {
  const R = { x: VB.x, y: VB.y, width: VB.w, height: VB.h };
  if (slug === "fundo-neve")
    return (
      <g>
        <defs>
          <Lg id={`${u}sky`} from="#0b1a3a" to="#3a5d8f" />
        </defs>
        <rect {...R} fill={`url(#${u}sky)`} />
        <circle cx="66" cy="-76" r="24" fill="#fffbe6" opacity=".18" />
        <circle cx="66" cy="-76" r="12" fill="#fff6d5" />
        {[
          [-80, -90, 1.6],
          [-50, -60, 1],
          [-84, -20, 1.3],
          [84, -20, 1.2],
          [-70, 30, 1.1],
          [80, 30, 1],
        ].map(([x, y, r]) => (
          <circle key={`s${x}${y}`} cx={x} cy={y} r={r} fill="#fff" />
        ))}
        {[
          [-66, -80],
          [30, -96],
          [80, 10],
          [-88, 8],
          [-30, -94],
        ].map(([x, y]) => (
          <path
            key={`f${x}${y}`}
            d={`M${x - 4} ${y}h8M${x} ${y - 4}v8M${x - 3} ${y - 3}l6 6M${x + 3} ${y - 3}l-6 6`}
            stroke="#fff"
            strokeWidth="1.2"
            strokeLinecap="round"
            opacity=".85"
          />
        ))}
        <path d="M-100 80 Q-50 68 0 78 T100 74 V112 H-100Z" fill="#e8f1fb" />
      </g>
    );
  if (slug === "fundo-arvore")
    return (
      <g>
        <defs>
          <Lg id={`${u}wall`} from="#fff3df" to="#f3d9b5" />
          <Lg id={`${u}tree`} from="#3f8f5f" to="#1f5c3a" />
        </defs>
        <rect {...R} fill={`url(#${u}wall)`} />
        <rect x="-100" y="88" width="200" height="24" fill="#c9905c" />
        <path
          d="M-100 -96 Q-75 -84 -50 -96 T0 -96 T50 -96 T100 -96"
          stroke="#2f6b4f"
          strokeWidth="5"
          fill="none"
        />
        {[-88, -62, -38, -12, 12, 38, 62, 88].map((x, i) => (
          <circle
            key={x}
            cx={x}
            cy={i % 2 ? -88 : -92}
            r="3.5"
            fill={["#e53935", "#f9d36b", "#42a5f5", "#ab47bc"][i % 4]}
          />
        ))}
        <g transform="translate(78 8)">
          <polygon points="0,-60 -18,-26 18,-26" fill={`url(#${u}tree)`} />
          <polygon points="0,-40 -24,8 24,8" fill={`url(#${u}tree)`} />
          <polygon points="0,-14 -30,46 30,46" fill={`url(#${u}tree)`} />
          <rect x="-5" y="46" width="10" height="26" fill="#7a4e2f" />
          {[
            [-6, -30, "#e53935"],
            [8, -6, "#42a5f5"],
            [-12, 2, "#f9d36b"],
            [12, 30, "#e53935"],
            [-16, 36, "#ab47bc"],
          ].map(([x, y, c]) => (
            <circle key={`${x}${y}`} cx={x} cy={y} r="3.8" fill={c as string} />
          ))}
          <polygon
            points={starPoints(0, -62, 9)}
            fill="#f9d36b"
            stroke="#c99a1e"
            strokeWidth="1"
          />
        </g>
        <g transform="translate(-92 64)">
          <rect width="24" height="18" rx="2" fill="#e53935" />
          <rect x="10" width="4" height="18" fill="#f9d36b" />
        </g>
      </g>
    );
  return (
    <g>
      <defs>
        <Lg id={`${u}bg`} from="#eef4fb" to="#cfdcec" />
      </defs>
      <rect {...R} fill={`url(#${u}bg)`} />
      {[
        [-70, -70, 20],
        [72, -54, 26],
        [66, 40, 14],
        [-74, 36, 12],
      ].map(([x, y, r]) => (
        <circle key={`${x}${y}`} cx={x} cy={y} r={r} fill="#fff" opacity=".5" />
      ))}
    </g>
  );
}

/** Roupas recortadas no próprio corpo do Vicks (sempre encaixam). */
function Outfit({
  slug,
  u,
  outline,
}: {
  slug?: string;
  u: string;
  outline: string;
}) {
  let content: ReactNode = null;
  if (slug === "sueter-natalino")
    content = (
      <>
        <rect x="-62" y="40" width="124" height="60" fill="#d32f2f" />
        <path
          d="M-62 42 Q0 56 62 42"
          stroke="#fdf3e1"
          strokeWidth="7"
          fill="none"
        />
        <rect x="-62" y="60" width="124" height="11" fill="#fdf3e1" />
        {[-36, -12, 12, 36].map((x) => (
          <path
            key={x}
            d={`M${x} 61.5v8M${x - 4} 65.5h8`}
            stroke="#2e7d32"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        ))}
        {[-30, 0, 30].map((x) => (
          <circle key={x} cx={x} cy="80" r="2.2" fill="#fdf3e1" />
        ))}
      </>
    );
  else if (slug === "traje-noel")
    content = (
      <>
        <rect x="-62" y="40" width="124" height="60" fill="#d32f2f" />
        <rect x="-5" y="46" width="10" height="54" fill="#fff" />
        <rect x="-62" y="66" width="124" height="8" fill="#2a2a2a" />
        <rect
          x="-9"
          y="64"
          width="18"
          height="12"
          rx="2"
          fill="none"
          stroke="#f9d36b"
          strokeWidth="3"
        />
        <path d="M-62 40 Q0 56 62 40 L62 48 Q0 64 -62 48Z" fill="#fff" />
      </>
    );
  else if (slug === "colete-elfo")
    content = (
      <>
        <rect x="-62" y="40" width="124" height="60" fill="#2e7d32" />
        <path
          d="M-54 42 l8 9 7 -8 7 9 7 -8 7 9 7 -8 7 9 7 -8 7 9 7 -8 7 9 7 -8 7 9 7 -8 7 9 L56 38 Q0 52 -54 38Z"
          fill="#fff"
        />
        {[60, 72].map((y) => (
          <circle
            key={y}
            cx="0"
            cy={y}
            r="3.2"
            fill="#f9d36b"
            stroke={INK}
            strokeWidth="1"
          />
        ))}
        <rect x="-62" y="78" width="124" height="5" fill="#5d4037" />
      </>
    );
  else if (slug === "vestido-mamae-noel")
    content = (
      <>
        <rect x="-62" y="40" width="124" height="60" fill="#d32f2f" />
        <rect
          x="-20"
          y="54"
          width="40"
          height="40"
          rx="8"
          fill="#fff"
          stroke={INK}
          strokeWidth="1.5"
        />
        <path
          d="M-12 70 h24 v10 q-12 6 -24 0Z"
          fill="#f8e1e1"
          stroke={INK}
          strokeWidth="1.2"
        />
        <rect x="-62" y="82" width="124" height="18" fill="#fff" />
        <path d="M-62 40 Q0 56 62 40 L62 48 Q0 64 -62 48Z" fill="#fff" />
      </>
    );
  else if (slug === "macacao-rena")
    content = (
      <>
        <rect x="-62" y="40" width="124" height="60" fill="#8d5a3b" />
        <ellipse cx="0" cy="68" rx="26" ry="20" fill="#d7b48a" />
        <path
          d="M-62 42 Q0 56 62 42"
          stroke="#6d4029"
          strokeWidth="4"
          fill="none"
        />
      </>
    );
  else if (slug === "corpo-neve")
    content = (
      <>
        <rect x="-62" y="40" width="124" height="60" fill="#f5f8fc" />
        <path
          d="M30 46 Q44 64 34 86"
          stroke="#d6e2f0"
          strokeWidth="8"
          fill="none"
          strokeLinecap="round"
        />
        {[52, 66, 80].map((y) => (
          <circle key={y} cx="0" cy={y} r="3.6" fill="#2a2a2a" />
        ))}
      </>
    );
  else if (slug && SPORT_OUTFIT[slug]) content = SPORT_OUTFIT[slug]();
  if (!content) return null;
  // Blusas vão só até a cintura (a calça aparece embaixo); conjuntos completos cobrem o corpo todo.
  const top = !FULL_OUTFITS.has(slug ?? "");
  return (
    <g>
      <defs>
        <clipPath id={`${u}body`}>
          <path d={BODY} />
        </clipPath>
        <clipPath id={`${u}top`}>
          <rect x="-80" y="-60" width="160" height={WAIST + 60} />
        </clipPath>
      </defs>
      <g clipPath={`url(#${u}body)`}>
        <g clipPath={top ? `url(#${u}top)` : undefined}>{content}</g>
        {top && <path d={`M-62 ${WAIST} H62`} stroke={INK} strokeWidth="1.5" opacity=".3" />}
      </g>
      <path d={BODY} fill="none" stroke={outline} strokeWidth="3" />
    </g>
  );
}

/** Bonés nas cores dos times (copa, aba, botão/costuras, faixas horizontais ou listras verticais). */
const TEAM_CAPS: Record<string, { crown: string; brim: string; detail: string; bands?: string[]; vstripes?: string }> = {
  "bone-tricolor": { crown: "#f8fafc", brim: "#d62828", detail: "#1d1d1f", bands: ["#d62828", "#f8fafc", "#1d1d1f"] },
  "bone-verde": { crown: "#17803d", brim: "#f8fafc", detail: "#f8fafc" },
  "bone-alvinegro": { crown: "#f8fafc", brim: "#1d1d1f", detail: "#1d1d1f" },
  "bone-listrado-pb": { crown: "#f8fafc", brim: "#1d1d1f", detail: "#1d1d1f", vstripes: "#1d1d1f" },
};

/**
 * Calças, bermudas e saias. `long` = cobre a perninha até o tornozelo; sem isso é bermuda/shorts.
 * `stripe` = faixa lateral; `band` = cós; `seam` = costura no meio; `skirt` = saia (rodada, sem perninhas).
 */
type Bottom = {
  fill: string;
  band: string;
  stripe?: string;
  long?: boolean;
  seam?: string;
  cuff?: boolean;
  pockets?: boolean;
  skirt?: "pregas" | "xadrez" | "tule" | "lisa";
};
const BOTTOMS: Record<string, Bottom> = {
  "calcao-pb": { fill: "#1d1d1f", stripe: "#f8fafc", band: "#f8fafc" },
  "calca-basica": { fill: "#3b5f8f", band: "#2c4a72", long: true, seam: "#c9a96e" },
  "calca-moletom": { fill: "#9aa3ad", band: "#7d8690", long: true, cuff: true },
  "calca-social": { fill: "#1f2f4a", band: "#172338", long: true, seam: "#30466b" },
  "calca-sarja": { fill: "#c8b48a", band: "#a8956c", long: true, pockets: true },
  "calca-preta": { fill: "#26262b", band: "#18181b", long: true },
  legging: { fill: "#1d1d1f", band: "#34343a", long: true, stripe: "#3a3a40" },
  "bermuda-jeans": { fill: "#4a72a8", band: "#3b5f8f", seam: "#c9a96e", cuff: true },
  "bermuda-cargo": { fill: "#6b7347", band: "#555c37", pockets: true },
  "shorts-praia": { fill: "#ff8a2a", band: "#fff", stripe: "#fff" },
  "shorts-academia": { fill: "#1b2d52", band: "#c5a15b", stripe: "#c5a15b" },
  "shorts-rosa": { fill: "#f48fb1", band: "#fff" },
  "saia-rosa": { fill: "#f48fb1", band: "#e06b97", skirt: "pregas" },
  "saia-jeans": { fill: "#4a72a8", band: "#3b5f8f", seam: "#c9a96e", skirt: "lisa" },
  "saia-xadrez": { fill: "#c62828", band: "#8e1c1c", skirt: "xadrez" },
  "saia-tutu": { fill: "#c9a7f0", band: "#a27fd6", skirt: "tule" },
};

/** Formato da saia rodada (coordenadas do tronco): da cintura até um pouco abaixo do corpo. */
const SKIRT = `M-56 ${WAIST} L56 ${WAIST} L68 100 Q0 110 -68 100Z`;

/** Saia por cima do corpo (sem recorte), com pregas, xadrez ou camadas de tule. */
function Skirt({ b, u }: { b: Bottom; u: string }) {
  return (
    <g stroke={INK} strokeWidth="2.5" strokeLinejoin="round">
      <defs>
        <clipPath id={`${u}sk`}>
          <path d={SKIRT} />
        </clipPath>
      </defs>
      {b.skirt === "tule" && <path d={`M-62 ${WAIST + 6} L62 ${WAIST + 6} L76 102 q-7 6 -14 0 q-7 6 -14 0 q-7 6 -14 0 q-7 6 -14 0 q-7 6 -14 0 q-7 6 -14 0 q-7 6 -14 0 q-7 6 -14 0 q-7 6 -14 0 q-7 6 -14 0Z`} fill={tone(b.fill, 1.25)} />}
      <path d={SKIRT} fill={b.fill} />
      <g clipPath={`url(#${u}sk)`} stroke="none">
        {b.skirt === "pregas" && [-48, -32, -16, 0, 16, 32, 48].map((x) => <path key={x} d={`M${x * 0.9} ${WAIST + 5} L${x * 1.15} 108`} stroke={tone(b.fill, 0.8)} strokeWidth="2" />)}
        {b.skirt === "xadrez" && (
          <>
            {[-50, -30, -10, 10, 30, 50].map((x) => <rect key={x} x={x - 3} y={WAIST} width="6" height="34" fill="#fff" opacity=".35" />)}
            {[86, 96].map((y) => <rect key={y} x="-70" y={y} width="140" height="4" fill="#fff" opacity=".35" />)}
          </>
        )}
        {b.skirt === "tule" && [90, 98].map((y) => <path key={y} d={`M-70 ${y} Q-35 ${y - 4} 0 ${y} T70 ${y}`} stroke="#fff" strokeOpacity=".45" strokeWidth="2" fill="none" />)}
        {b.seam && <path d={`M0 ${WAIST + 5} V110`} stroke={b.seam} strokeWidth="1.6" strokeDasharray="3 2" />}
        <rect x="-70" y={WAIST} width="140" height="5" fill={b.band} />
      </g>
      <path d={SKIRT} fill="none" />
    </g>
  );
}

/** Vestidos: corpo inteiro numa cor, com saia rodada por cima; cada um com o seu detalhe. */
const DRESSES: Record<string, { top: string; skirt: string; detail: (u: string) => ReactNode }> = {
  "vestido-floral": {
    top: "#ffd54f",
    skirt: "#ffca28",
    detail: () =>
      [
        [-30, 88],
        [6, 94],
        [36, 86],
        [-12, 102],
        [-44, 98],
        [44, 100],
        [-18, 58],
        [20, 64],
      ].map(([x, y]) => (
        <g key={`${x}${y}`}>
          {[0, 72, 144, 216, 288].map((a) => (
            <circle key={a} cx={x + 3.4 * Math.cos((a * Math.PI) / 180)} cy={y + 3.4 * Math.sin((a * Math.PI) / 180)} r="2.6" fill="#fff" />
          ))}
          <circle cx={x} cy={y} r="2" fill="#f06292" />
        </g>
      )),
  },
  "vestido-xadrez": {
    top: "#e53935",
    skirt: "#e53935",
    detail: () => (
      <>
        {[-50, -30, -10, 10, 30, 50].map((x) => <rect key={x} x={x - 3} y="40" width="6" height="72" fill="#fff" opacity=".4" />)}
        {[52, 64, 88, 100].map((y) => <rect key={y} x="-80" y={y} width="160" height="5" fill="#fff" opacity=".4" />)}
        <path d={`M0 ${WAIST} l-12 -6 v12Z M0 ${WAIST} l12 -6 v12Z`} fill="#fff" stroke={INK} strokeWidth="1.5" />
        <circle cx="0" cy={WAIST} r="3" fill="#fff" stroke={INK} strokeWidth="1.5" />
      </>
    ),
  },
  "vestido-festa": {
    top: "#1b2d52",
    skirt: "#22386a",
    detail: () => (
      <>
        <rect x="-70" y={WAIST - 3} width="140" height="6" fill="#c5a15b" />
        {[
          [-40, 90],
          [-14, 98],
          [12, 88],
          [38, 96],
          [-26, 56],
          [24, 60],
          [0, 104],
        ].map(([x, y]) => (
          <path key={`${x}${y}`} d={`M${x} ${y - 4} L${x + 1.2} ${y - 1.2} L${x + 4} ${y} L${x + 1.2} ${y + 1.2} L${x} ${y + 4} L${x - 1.2} ${y + 1.2} L${x - 4} ${y} L${x - 1.2} ${y - 1.2}Z`} fill="#f9d36b" />
        ))}
      </>
    ),
  },
  "vestido-princesa": {
    top: "#f48fb1",
    skirt: "#f8a5c2",
    detail: () => (
      <>
        <path d="M-62 42 Q0 56 62 42" stroke="#fff" strokeWidth="5" fill="none" />
        <path d={`M-64 102 q8 6 16 0 q8 6 16 0 q8 6 16 0 q8 6 16 0 q8 6 16 0 q8 6 16 0 q8 6 16 0 q8 6 16 0`} stroke="#fff" strokeWidth="3" fill="none" />
        <circle cx="0" cy="60" r="4" fill="#fff" />
      </>
    ),
  },
};

function Dress({ slug, u, outline }: { slug: string; u: string; outline: string }) {
  const d = DRESSES[slug];
  return (
    <g>
      <defs>
        <clipPath id={`${u}dr`}>
          <path d={BODY} />
          <path d={SKIRT} />
        </clipPath>
        <clipPath id={`${u}drb`}>
          <path d={BODY} />
        </clipPath>
      </defs>
      <rect x="-70" y="38" width="140" height="70" fill={d.top} clipPath={`url(#${u}drb)`} />
      <path d={BODY} fill="none" stroke={outline} strokeWidth="3" />
      <path d={SKIRT} fill={d.skirt} stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
      <g clipPath={`url(#${u}dr)`}>{d.detail(u)}</g>
      <path d={SKIRT} fill="none" stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
    </g>
  );
}

/** Laços no alto da cabeça (só aparecem sem chapéu). */
const BOWS: Record<string, { fill: string; dots?: string; plaid?: boolean }> = {
  "laco-vermelho": { fill: "#e53935" },
  "laco-rosa": { fill: "#f06292" },
  "laco-poa": { fill: "#1b2d52", dots: "#fff" },
  "laco-dourado": { fill: "#e0b552" },
  "laco-lilas": { fill: "#b39ddb" },
  "laco-xadrez": { fill: "#d32f2f", plaid: true },
};
function Bow({ slug, y }: { slug?: string; y: number }) {
  const b = slug ? BOWS[slug] : undefined;
  if (!b) return null;
  const loop = (s: number) => `M0 0 C${s * 8} -13 ${s * 26} -13 ${s * 24} 0 C${s * 26} 13 ${s * 8} 13 0 0Z`;
  return (
    <g transform={`translate(30 ${y}) rotate(18)`} stroke={INK} strokeWidth="2.2" strokeLinejoin="round">
      <path d="M-3 2 L-10 17 L-4 15 L-1 19Z M3 2 L10 17 L4 15 L1 19Z" fill={tone(b.fill, 0.85)} />
      {[-1, 1].map((s) => (
        <g key={s}>
          <path d={loop(s)} fill={b.fill} />
          {b.dots && [7, 14, 19].map((x, i) => <circle key={x} cx={s * x} cy={i === 1 ? -4 : 3} r="1.8" fill={b.dots} stroke="none" />)}
          {b.plaid && <path d={`M${s * 8} -8 V8 M${s * 16} -9 V9 M${s * 4} -3 H${s * 23} M${s * 4} 4 H${s * 23}`} stroke="#fff" strokeOpacity=".6" strokeWidth="1.6" />}
        </g>
      ))}
      <circle cx="0" cy="0" r="5" fill={tone(b.fill, 0.85)} />
      <path d="M-14 -5 q4 -3 8 -1" stroke="#fff" strokeOpacity=".5" strokeWidth="1.6" fill="none" />
    </g>
  );
}

/** Parte da calça no tronco (coordenadas do tronco, recortada no corpo). */
function BottomsTorso({ slug, u, outline }: { slug?: string; u: string; outline: string }) {
  const b = slug ? BOTTOMS[slug] : undefined;
  if (!b) return null;
  if (b.skirt) return <Skirt b={b} u={u} />;
  return (
    <g>
      <defs>
        <clipPath id={`${u}bodyb`}>
          <path d={BODY} />
        </clipPath>
      </defs>
      <g clipPath={`url(#${u}bodyb)`}>
        <rect x="-62" y={WAIST} width="124" height="30" fill={b.fill} />
        <rect x="-62" y={WAIST} width="124" height="5" fill={b.band} />
        {b.stripe && <path d={`M-46 ${WAIST + 5} V104 M46 ${WAIST + 5} V104`} stroke={b.stripe} strokeWidth="4" />}
        {b.seam && <path d={`M0 ${WAIST + 5} V104`} stroke={b.seam} strokeWidth="1.6" strokeDasharray="3 2" />}
        {b.seam && b.long && <rect x="-3" y={WAIST + 0.5} width="6" height="4" rx="1" fill="#e3c27a" stroke={INK} strokeWidth=".8" />}
        {b.pockets && <path d={`M-40 ${WAIST + 6} q6 8 14 8 M40 ${WAIST + 6} q-6 8 -14 8`} stroke={tone(b.fill, 0.7)} strokeWidth="2" fill="none" />}
      </g>
      <path d={BODY} fill="none" stroke={outline} strokeWidth="3" />
    </g>
  );
}

/** Perninhas da calça (coordenadas da tela, desenhadas antes do corpo). */
function BottomsLegs({ slug, outline }: { slug?: string; outline: string }) {
  const b = slug ? BOTTOMS[slug] : undefined;
  if (!b || b.skirt) return null;
  const h = b.long ? 25 : 14;
  return (
    <g>
      {FEET.map((cx) => (
        <g key={cx}>
          <rect x={cx - 9.5} y="72" width="19" height={h} rx="4" fill={b.fill} stroke={outline} strokeWidth="2.5" />
          {b.stripe && <path d={`M${cx + (cx < 0 ? -6 : 6)} 74 V${72 + h - 1}`} stroke={b.stripe} strokeWidth="3" />}
          {b.pockets && <rect x={cx + (cx < 0 ? -9 : 2)} y="76" width="7" height="7" rx="1.5" fill={tone(b.fill, 0.85)} stroke={outline} strokeWidth="1.2" />}
          {b.cuff ? (
            <rect x={cx - 9.5} y={72 + h - 5} width="19" height="5" rx="2" fill={b.band} stroke={outline} strokeWidth="1.5" />
          ) : (
            b.long && <path d={`M${cx - 8} ${72 + h - 4} H${cx + 8}`} stroke={b.band} strokeWidth="2" />
          )}
        </g>
      ))}
    </g>
  );
}

/** Número de camisa (contorno escuro para ler bem em qualquer cor). */
function Num({ n, x = 0, y = 82, fill = "#fff", size = 20 }: { n: string; x?: number; y?: number; fill?: string; size?: number }) {
  return (
    <text x={x} y={y} textAnchor="middle" fontFamily="Arial Black, Arial, sans-serif" fontWeight="900" fontSize={size} fill={fill} stroke={INK} strokeWidth="1.2" paintOrder="stroke">
      {n}
    </text>
  );
}

/** Gola em V e gola redonda, desenhadas a partir do pescoço (y ≈ 40). */
const VNECK = (fill: string) => <path d="M-16 38 L0 56 L16 38" fill="none" stroke={fill} strokeWidth="6" strokeLinejoin="round" />;
const CREW = (fill: string) => <path d="M-62 40 Q0 56 62 40" stroke={fill} strokeWidth="7" fill="none" />;

/** Uniformes esportivos (recortados no corpo, como as demais roupas). */
const SPORT_OUTFIT: Record<string, () => ReactNode> = {
  // Camiseta básica (grátis): branca, gola redonda cinza.
  "camiseta-basica": () => (
    <>
      <rect x="-62" y="38" width="124" height="62" fill="#f5f7fa" />
      {CREW("#c5cdd8")}
      <path d="M-30 58 q4 3 8 0" stroke="#dde3ea" strokeWidth="2" fill="none" />
    </>
  ),
  "camisa-futebol": () => (
    <>
      <rect x="-62" y="38" width="124" height="62" fill="#ffd23f" />
      <rect x="-62" y="86" width="124" height="14" fill="#1f5fbf" />
      <path d="M-62 60 h14 M48 60 h14" stroke="#1f8a4c" strokeWidth="5" />
      {VNECK("#1f8a4c")}
      <Num n="10" fill="#1f8a4c" />
    </>
  ),
  // Camisas nas cores do futebol paulista: só cores e listras, sem escudo, nome ou patrocinador de clube.
  "camisa-tricolor": () => (
    <>
      <rect x="-62" y="38" width="124" height="62" fill="#f8fafc" />
      <rect x="-62" y="58" width="124" height="6" fill="#d62839" />
      <rect x="-62" y="64" width="124" height="5" fill="#f8fafc" />
      <rect x="-62" y="69" width="124" height="6" fill="#1d1d1f" />
      {CREW("#1d1d1f")}
      <Num n="9" y={90} fill="#d62839" size={14} />
    </>
  ),
  "camisa-verde": () => (
    <>
      <rect x="-62" y="38" width="124" height="62" fill="#17803d" />
      <path d="M-62 60 h14 M48 60 h14" stroke="#f8fafc" strokeWidth="5" />
      {CREW("#f8fafc")}
      <Num n="10" y={68} size={15} fill="#f8fafc" />
    </>
  ),
  "camisa-alvinegra": () => (
    <>
      <rect x="-62" y="38" width="124" height="62" fill="#f8fafc" />
      <path d="M-62 60 h14 M48 60 h14" stroke="#1d1d1f" strokeWidth="5" />
      {CREW("#1d1d1f")}
      <Num n="7" y={68} size={15} fill="#1d1d1f" />
    </>
  ),
  "camisa-listrada-pb": () => (
    <>
      <rect x="-62" y="38" width="124" height="62" fill="#f8fafc" />
      {[-56, -32, -8, 16, 40].map((x) => (
        <rect key={x} x={x} y="38" width="12" height="62" fill="#1d1d1f" />
      ))}
      {CREW("#f8fafc")}
    </>
  ),
  "regata-academia": () => (
    <>
      <path d="M-40 38 Q-30 52 -26 40 L26 40 Q30 52 40 38 L62 38 V100 H-62 V38Z" fill="#3a3f47" />
      <path d="M-62 74 H62" stroke="#c5a15b" strokeWidth="5" />
      <path d="M-24 40 Q0 58 24 40" stroke="#2a2e34" strokeWidth="4" fill="none" />
    </>
  ),
  kimono: () => (
    <>
      <rect x="-62" y="38" width="124" height="62" fill="#fbfbf8" />
      <path d="M-30 38 L10 80 M30 38 L-6 74" stroke="#d9dde3" strokeWidth="9" strokeLinecap="round" />
      <path d="M-30 38 L10 80 M30 38 L-6 74" stroke={INK} strokeWidth="1.2" fill="none" />
      <rect x="-62" y="72" width="124" height="9" fill="#1d1d1f" />
      <path d="M-4 80 l-8 14 M4 80 l8 14" stroke="#1d1d1f" strokeWidth="5" strokeLinecap="round" />
    </>
  ),
  "maio-natacao": () => (
    <>
      <rect x="-62" y="44" width="124" height="56" fill="#1d6fd1" />
      <path d="M-62 60 q10 -5 20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0" stroke="#7fd3ff" strokeWidth="3.5" fill="none" />
      <path d="M-62 74 q10 -5 20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0" stroke="#7fd3ff" strokeWidth="3.5" fill="none" />
      <path d="M-62 44 Q0 56 62 44" stroke="#0f4a94" strokeWidth="4" fill="none" />
    </>
  ),
  "camisa-volei": () => (
    <>
      <rect x="-62" y="38" width="124" height="62" fill="#ff8a2a" />
      <path d="M-62 56 L-38 100 M62 56 L38 100" stroke="#fff" strokeWidth="5" />
      {CREW("#fff")}
      <Num n="7" />
    </>
  ),
  "regata-beach": () => (
    <>
      <path d="M-40 38 Q-30 52 -26 40 L26 40 Q30 52 40 38 L62 38 V100 H-62 V38Z" fill="#fdfdfb" />
      <path d="M-62 66 H62" stroke="#1ec8c0" strokeWidth="9" />
      <path d="M-24 40 Q0 58 24 40" stroke="#1ec8c0" strokeWidth="4" fill="none" />
    </>
  ),
  "camiseta-corrida": () => (
    <>
      <rect x="-62" y="38" width="124" height="62" fill="#b6f03c" />
      {CREW("#4b6b12")}
      <rect x="-17" y="58" width="34" height="22" rx="3" fill="#fff" stroke={INK} strokeWidth="1.4" />
      <circle cx="-13" cy="62" r="1.4" fill={INK} />
      <circle cx="13" cy="62" r="1.4" fill={INK} />
      <Num n="42" y={76} fill={INK} size={13} />
    </>
  ),
  "camisa-ciclismo": () => (
    <>
      <rect x="-62" y="38" width="124" height="62" fill="#1d4ed8" />
      <path d="M-62 58 H62 M-62 66 H62" stroke="#facc15" strokeWidth="4" />
      <path d="M0 40 V100" stroke="#cbd5e1" strokeWidth="2.5" />
      {CREW("#0f2f8f")}
    </>
  ),
  "regata-basquete": () => (
    <>
      <path d="M-40 38 Q-30 52 -26 40 L26 40 Q30 52 40 38 L62 38 V100 H-62 V38Z" fill="#d62839" />
      <path d="M-24 40 Q0 58 24 40" stroke="#fff" strokeWidth="4" fill="none" />
      <path d="M-40 38 Q-30 52 -26 40 M40 38 Q30 52 26 40" stroke="#fff" strokeWidth="3" fill="none" />
      <Num n="23" />
    </>
  ),
  "top-yoga": () => (
    <>
      <rect x="-62" y="38" width="124" height="62" fill="#b9a3e8" />
      <path d="M-30 40 Q0 64 30 40" fill="#9a7fdc" />
      <rect x="-62" y="76" width="124" height="24" fill="#6c4fb8" />
      <path d="M-62 76 H62" stroke="#f5f0ff" strokeWidth="2" />
    </>
  ),
  agasalho: () => (
    <>
      <rect x="-62" y="38" width="124" height="62" fill="#1b2d52" />
      <path d="M0 40 V100" stroke="#cfd6e2" strokeWidth="3" />
      <path d="M-50 40 V100 M50 40 V100" stroke="#fff" strokeWidth="3" />
      <path d="M-44 40 V100 M44 40 V100" stroke="#e53935" strokeWidth="3" />
      <path d="M-14 38 Q0 50 14 38" stroke="#cfd6e2" strokeWidth="5" fill="none" />
      <circle cx="0" cy="54" r="2.5" fill="#cfd6e2" />
    </>
  ),
};

function Holly({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g
      transform={`translate(${x} ${y}) scale(${s})`}
      stroke={INK}
      strokeWidth="1.5"
      strokeLinejoin="round"
    >
      <path
        d="M0 0 C-6 -6 -14 -4 -18 -10 C-12 -10 -10 -16 -4 -14 C-6 -8 -2 -4 0 0Z"
        fill="#2e7d32"
      />
      <path
        d="M0 0 C6 -6 14 -4 18 -10 C12 -10 10 -16 4 -14 C6 -8 2 -4 0 0Z"
        fill="#43a047"
      />
      <circle cx="-3.5" cy="-1" r="3.6" fill="#e53935" />
      <circle cx="3.5" cy="-1" r="3.6" fill="#e53935" />
      <circle cx="0" cy="-5.5" r="3.6" fill="#d32f2f" />
    </g>
  );
}

/** Cor das mangas (braços) de cada roupa. */
const SLEEVE: Record<string, string> = {
  "sueter-natalino": "#d32f2f",
  "traje-noel": "#d32f2f",
  "colete-elfo": "#d32f2f",
  "vestido-mamae-noel": "#d32f2f",
  "macacao-rena": "#8d5a3b",
  "corpo-neve": "#f5f8fc",
  "camisa-futebol": "#ffd23f",
  "camisa-tricolor": "#f8fafc",
  "camisa-verde": "#17803d",
  "camisa-alvinegra": "#f8fafc",
  "camisa-listrada-pb": "#1d1d1f",
  kimono: "#fbfbf8",
  "camisa-volei": "#ff8a2a",
  "camiseta-corrida": "#b6f03c",
  "camisa-ciclismo": "#1d4ed8",
  agasalho: "#1b2d52",
  "camiseta-basica": "#f5f7fa",
  "vestido-floral": "#ffd54f",
  "vestido-xadrez": "#e53935",
  "vestido-festa": "#1b2d52",
  "vestido-princesa": "#f8a5c2",
};

const FEET = [-15, 15];

/** Calçados esportivos: cores do cabedal, solado e detalhe lateral. */
const SPORT_SHOES: Record<string, { upper: string; sole: string; detail: string; studs?: boolean; high?: boolean; buckle?: boolean }> = {
  chuteiras: { upper: "#1d1d1f", sole: "#1d1d1f", detail: "#fff", studs: true },
  "tenis-treino": { upper: "#f8fafc", sole: "#cbd5e1", detail: "#2563eb" },
  "tenis-quadra": { upper: "#f8fafc", sole: "#facc15", detail: "#ff8a2a" },
  "tenis-corrida": { upper: "#ff6b1a", sole: "#fff", detail: "#b6f03c" },
  "tenis-cano-alto": { upper: "#d62839", sole: "#f8fafc", detail: "#fff", high: true },
  "sapatilha-ciclismo": { upper: "#1d1d1f", sole: "#475569", detail: "#facc15", buckle: true },
};

/** Sapatos nos pezinhos (y ≈ 86…104). */
function Shoes({ slug }: { slug?: string }) {
  if (!slug) return null;
  return (
    <g stroke={INK} strokeWidth="2" strokeLinejoin="round">
      {FEET.map((cx) => {
        const s = cx < 0 ? -1 : 1; // ponta do sapato para fora
        if (slug === "botas-noel")
          return (
            <g key={cx}>
              <path
                d={`M${cx - s * 8} 86 h${s * 16} v10 q${s * 10} 0 ${s * 10} 8 h${-s * 26}Z`}
                fill="#222"
              />
              <rect
                x={cx - 9}
                y="83"
                width="18"
                height="6"
                rx="3"
                fill="#fff"
              />
            </g>
          );
        if (slug === "sapatilhas-vermelhas")
          return (
            <g key={cx}>
              <ellipse
                cx={cx + s * 2}
                cy="101"
                rx="11"
                ry="5.5"
                fill="#e53935"
              />
              <circle cx={cx} cy="98" r="2.6" fill="#fff" strokeWidth="1" />
            </g>
          );
        if (slug === "sapatos-elfo")
          return (
            <g key={cx}>
              <path
                d={`M${cx - s * 8} 94 h${s * 14} q${s * 10} 0 ${s * 12} -8 q${s * 3} 8 ${-s * 2} 16 h${-s * 24}Z`}
                fill="#2e7d32"
              />
              <circle
                cx={cx + s * 18}
                cy="86"
                r="3.2"
                fill="#f9d36b"
                strokeWidth="1.2"
              />
            </g>
          );
        if (slug === "cascos-rena")
          return (
            <g key={cx}>
              <rect
                x={cx - 9}
                y="91"
                width="18"
                height="12"
                rx="3"
                fill="#3e2723"
              />
              <path d={`M${cx} 94 v9`} stroke="#8d6e63" />
            </g>
          );
        if (slug === "botinhas-neve")
          return (
            <g key={cx}>
              <rect
                x={cx - 9}
                y="86"
                width="18"
                height="17"
                rx="5"
                fill="#42a5f5"
              />
              {[-6, 0, 6].map((dx) => (
                <circle
                  key={dx}
                  cx={cx + dx}
                  cy="86"
                  r="4"
                  fill="#fff"
                  strokeWidth="1.2"
                />
              ))}
            </g>
          );
        const sport = SPORT_SHOES[slug];
        if (sport)
          return (
            <g key={cx}>
              {/* cano alto (basquete) */}
              {sport.high && <rect x={cx - 9} y="84" width="18" height="12" rx="4" fill={sport.upper} />}
              {/* corpo do tênis, com a ponta para fora */}
              <path d={`M${cx - s * 10} 94 q0 -6 ${s * 8} -6 h${s * 6} q${s * 9} 2 ${s * 10} 10 v4 h${-s * 24}Z`} fill={sport.upper} />
              <path d={`M${cx - s * 10} 102 h${s * 24}`} stroke={sport.sole} strokeWidth="4" strokeLinecap="round" />
              <path d={`M${cx - s * 3} 92 l${s * 8} 4`} stroke={sport.detail} strokeWidth="2.6" strokeLinecap="round" />
              {/* travas da chuteira */}
              {sport.studs && [-6, 0, 6].map((d) => <rect key={d} x={cx + s * d - 1.5} y="104" width="3" height="3.5" fill="#d9dde3" strokeWidth="0.8" />)}
              {/* fivela da sapatilha de ciclismo */}
              {sport.buckle && <rect x={cx - 4} y="88" width="8" height="5" rx="1" fill="#cbd5e1" strokeWidth="1" />}
            </g>
          );
        return null;
      })}
    </g>
  );
}

function Accessory({
  slug,
  u,
  body,
  outline,
}: {
  slug?: string;
  u: string;
  body: string;
  outline: string;
}) {
  if (slug === "barba-noel")
    return (
      <g stroke="#b8c4d2" strokeWidth="2" strokeLinejoin="round">
        <path
          d="M-40 4 Q-48 34 -34 52 Q-24 66 -10 68 Q0 74 10 68 Q24 66 34 52 Q48 34 40 4 Q38 20 26 30 Q14 37 0 36 Q-14 37 -26 30 Q-38 20 -40 4Z"
          fill="#fff"
        />
        <path
          d="M-30 40 Q-24 50 -16 54 M30 40 Q24 50 16 54 M0 46 V60"
          stroke="#d6dee8"
          strokeWidth="2"
          fill="none"
          strokeLinecap="round"
        />
        <path
          d="M0 22 Q-9 15 -19 21 Q-12 27 0 23Z M0 22 Q9 15 19 21 Q12 27 0 23Z"
          fill="#fff"
        />
      </g>
    );
  if (slug === "oculos-redondos")
    return (
      <g fill="#fff" fillOpacity=".2" stroke="#c99a1e" strokeWidth="2.6">
        <circle cx="-14" cy="6" r="12" />
        <circle cx="14" cy="6" r="12" />
        <path d="M-2 4 Q0 2 2 4" fill="none" />
      </g>
    );
  if (slug === "orelhas-elfo")
    return (
      <g stroke={outline} strokeWidth="2.5" strokeLinejoin="round">
        <path d="M-50 -8 L-74 -22 L-52 10Z" fill={body} />
        <path d="M50 -8 L74 -22 L52 10Z" fill={body} />
        <path
          d="M-54 -4 L-66 -14 L-54 4Z M54 -4 L66 -14 L54 4Z"
          fill="#ff8fa3"
          stroke="none"
          opacity=".6"
        />
      </g>
    );
  if (slug === "nariz-vermelho")
    return (
      <g>
        <circle
          cx="0"
          cy="16"
          r="5.5"
          fill="#e53935"
          stroke={INK}
          strokeWidth="1.5"
        />
        <circle cx="-1.8" cy="14" r="1.8" fill="#fff" />
      </g>
    );
  if (slug === "cachecol-listrado")
    return (
      <g stroke={INK} strokeWidth="2.5" strokeLinejoin="round">
        <defs>
          <pattern
            id={`${u}st`}
            width="10"
            height="10"
            patternUnits="userSpaceOnUse"
            patternTransform="rotate(70)"
          >
            <rect width="10" height="10" fill="#e53935" stroke="none" />
            <rect width="4" height="10" fill="#fff" stroke="none" />
          </pattern>
        </defs>
        <path d="M18 52 l14 0 l5 30 l-18 2Z" fill={`url(#${u}st)`} />
        <path
          d="M-56 38 Q0 54 56 38 L58 52 Q0 70 -58 52Z"
          fill={`url(#${u}st)`}
        />
        <path
          d="M21 84 v6 M27 84 v6 M33 83 v6"
          stroke="#e53935"
          strokeWidth="2.5"
        />
      </g>
    );
  if (slug === "oculos-estrela")
    return (
      <g strokeLinejoin="round">
        {[-15, 15].map((x) => (
          <g key={x}>
            <polygon
              points={starPoints(x, 6, 16, 0.58)}
              fill="#f9d36b"
              fillOpacity=".25"
              stroke={INK}
              strokeWidth="5"
            />
            <polygon
              points={starPoints(x, 6, 16, 0.58)}
              fill="none"
              stroke="#f9c22e"
              strokeWidth="3"
            />
          </g>
        ))}
        <path
          d="M-4 2 Q0 -1 4 2"
          stroke="#f9c22e"
          strokeWidth="3"
          fill="none"
        />
      </g>
    );
  if (slug === "gravata-azevinho")
    return (
      <g stroke={INK} strokeWidth="2.2" strokeLinejoin="round">
        <path
          d="M0 48 L-16 39 Q-19 48 -16 57Z M0 48 L16 39 Q19 48 16 57Z"
          fill="#2e7d32"
        />
        <Holly x={0} y={52} s={0.6} />
      </g>
    );
  if (slug === "oculos-natacao")
    return (
      <g stroke={INK} strokeWidth="2.2" strokeLinejoin="round">
        <path d="M-44 4 Q-40 -2 -27 2 M44 4 Q40 -2 27 2" stroke="#1d6fd1" strokeWidth="5" fill="none" />
        <defs>
          <Lg id={`${u}lens`} from="#7fd3ff" to="#6d28d9" />
        </defs>
        {[-14, 14].map((x) => (
          <ellipse key={x} cx={x} cy="5" rx="12.5" ry="10" fill={`url(#${u}lens)`} />
        ))}
        <path d="M-2 4 h4" strokeWidth="3" />
        {[-14, 14].map((x) => (
          <path key={x} d={`M${x - 6} 1 q3 -3 7 -2`} stroke="#fff" strokeWidth="2" fill="none" strokeLinecap="round" />
        ))}
      </g>
    );
  return null;
}

/** Equipamento esportivo, na mãozinha esquerda do Vicks (fica visível também quando ele acena com a direita). */
function Equipment({ slug, u }: { slug?: string; u: string }) {
  if (!slug) return null;
  const at = (node: ReactNode) => (
    <g transform="translate(-64 72)" stroke={INK} strokeWidth="2" strokeLinejoin="round">
      {node}
    </g>
  );
  if (slug === "bola-futebol")
    return at(
      <>
        <circle r="15" fill="#fff" />
        <polygon
          points={[0, 1, 2, 3, 4].map((i) => `${(6.5 * Math.sin((i * 2 * Math.PI) / 5)).toFixed(2)},${(-6.5 * Math.cos((i * 2 * Math.PI) / 5)).toFixed(2)}`).join(" ")}
          fill="#1d1d1f"
          strokeWidth="1"
        />
        {[0, 72, 144, 216, 288].map((a) => (
          <path key={a} d="M0 -6.5 L0 -15" transform={`rotate(${a})`} strokeWidth="1.4" />
        ))}
      </>,
    );
  if (slug === "bola-volei")
    return at(
      <>
        <circle r="15" fill="#fff" />
        <path d="M-15 0 Q0 -6 8 -13 M-6 14 Q2 0 15 2 M-9 -12 Q-4 2 6 14" fill="none" stroke="#1d6fd1" strokeWidth="3" />
        <path d="M-15 0 Q0 -6 8 -13" fill="none" stroke="#facc15" strokeWidth="2" transform="translate(2 4)" />
        <circle r="15" fill="none" />
      </>,
    );
  if (slug === "bola-basquete")
    return at(
      <>
        <circle r="15" fill="#f08a24" />
        <path d="M-15 0 H15 M0 -15 V15 M-10 -11 Q-4 0 -10 11 M10 -11 Q4 0 10 11" fill="none" strokeWidth="1.6" />
      </>,
    );
  if (slug === "haltere")
    return at(
      <>
        <rect x="-16" y="-2.5" width="32" height="5" rx="2" fill="#94a3b8" />
        <rect x="-20" y="-10" width="8" height="20" rx="2" fill="#334155" />
        <rect x="12" y="-10" width="8" height="20" rx="2" fill="#334155" />
      </>,
    );
  if (slug === "luvas-boxe")
    return (
      <g stroke={INK} strokeWidth="2" strokeLinejoin="round">
        {[-1, 1].map((s) => (
          <g key={s} transform={`translate(${s * 61} 64)`}>
            <path d="M-9 -2 Q-11 -14 0 -14 Q11 -14 10 -2 Q10 8 0 9 Q-9 8 -9 -2Z" fill="#d62839" />
            <rect x="-7" y="6" width="14" height="6" rx="2" fill="#fff" />
            <path d="M-4 -9 q4 -2 8 0" stroke="#fff" strokeOpacity=".6" fill="none" />
          </g>
        ))}
      </g>
    );
  if (slug === "raquete-beach")
    return (
      <g transform="translate(-64 70) rotate(-28)" stroke={INK} strokeWidth="2" strokeLinejoin="round">
        <rect x="-3.5" y="2" width="7" height="22" rx="3" fill="#1d1d1f" />
        <ellipse cx="0" cy="-12" rx="14" ry="17" fill="#1ec8c0" />
        {[-6, 0, 6].map((x) => (
          <circle key={x} cx={x} cy="-14" r="1.6" fill="#0f766e" strokeWidth="0" />
        ))}
        {[-6, 0, 6].map((x) => (
          <circle key={`b${x}`} cx={x} cy="-6" r="1.6" fill="#0f766e" strokeWidth="0" />
        ))}
        <circle cx="16" cy="-30" r="6" fill="#ff8a2a" />
      </g>
    );
  if (slug === "tapete-yoga")
    return (
      <g transform="translate(-66 74) rotate(-12)" stroke={INK} strokeWidth="2" strokeLinejoin="round">
        <rect x="-8" y="-20" width="16" height="40" rx="8" fill="#4fd1c5" />
        <ellipse cx="0" cy="-20" rx="8" ry="4" fill="#38b2a6" />
        <ellipse cx="0" cy="-20" rx="3" ry="1.5" fill="#2c7a73" strokeWidth="1" />
        <path d="M-8 -4 H8 M-8 8 H8" stroke="#6c4fb8" strokeWidth="3" />
      </g>
    );
  if (slug === "garrafinha")
    return (
      <g transform="translate(-64 72)" stroke={INK} strokeWidth="2" strokeLinejoin="round">
        <defs>
          <Lg id={`${u}gf`} from="#7fd3ff" to="#1d6fd1" />
        </defs>
        <rect x="-7" y="-14" width="14" height="28" rx="5" fill={`url(#${u}gf)`} />
        <rect x="-4.5" y="-20" width="9" height="7" rx="2" fill="#1d1d1f" />
        <path d="M-7 -2 H7" stroke="#fff" strokeWidth="2.5" />
      </g>
    );
  return null;
}

/** Chapéus desenhados com a aba em y = 0 e largura ~150; escalados por penteado. */
function HatShape({ slug, u }: { slug?: string; u: string }) {
  if (slug === "gorro-noel")
    return (
      <g stroke={INK} strokeWidth="3" strokeLinejoin="round">
        <defs>
          <Lg id={`${u}gn`} from="#ef5350" to="#b71c1c" />
          <Lg id={`${u}fur`} from="#ffffff" to="#dfe7f0" />
        </defs>
        <path
          d="M-66 0 C-62 -56 8 -86 52 -60 C76 -46 90 -20 96 14 L82 16 C78 2 72 -8 64 -14 L68 0Z"
          fill={`url(#${u}gn)`}
        />
        <path
          d="M-30 -40 C-10 -58 20 -60 36 -54"
          stroke="#fff"
          strokeOpacity=".4"
          strokeWidth="5"
          fill="none"
          strokeLinecap="round"
        />
        <rect
          x="-80"
          y="-14"
          width="160"
          height="28"
          rx="14"
          fill={`url(#${u}fur)`}
        />
        <circle cx="92" cy="22" r="14" fill={`url(#${u}fur)`} />
      </g>
    );
  if (slug === "tiara-rena")
    return (
      <g strokeLinecap="round" strokeLinejoin="round">
        <g stroke={INK} strokeWidth="12" fill="none">
          <path d="M-42 -14 C-50 -40 -52 -58 -44 -80 M-48 -46 C-60 -52 -68 -56 -74 -68 M-48 -62 C-40 -66 -34 -72 -32 -82" />
          <path d="M42 -14 C50 -40 52 -58 44 -80 M48 -46 C60 -52 68 -56 74 -68 M48 -62 C40 -66 34 -72 32 -82" />
        </g>
        <g stroke="#a1724f" strokeWidth="6.5" fill="none">
          <path d="M-42 -14 C-50 -40 -52 -58 -44 -80 M-48 -46 C-60 -52 -68 -56 -74 -68 M-48 -62 C-40 -66 -34 -72 -32 -82" />
          <path d="M42 -14 C50 -40 52 -58 44 -80 M48 -46 C60 -52 68 -56 74 -68 M48 -62 C40 -66 34 -72 32 -82" />
        </g>
        <path d="M-70 4 Q0 -36 70 4" stroke={INK} strokeWidth="9" fill="none" />
        <path
          d="M-70 4 Q0 -36 70 4"
          stroke="#7b4a2e"
          strokeWidth="4.5"
          fill="none"
        />
        <Holly x={0} y={-16} s={1.2} />
      </g>
    );
  if (slug === "gorro-elfo")
    return (
      <g stroke={INK} strokeWidth="3" strokeLinejoin="round">
        <defs>
          <Lg id={`${u}ge`} from="#66bb6a" to="#1b5e20" x2={1} y2={1} />
        </defs>
        <path
          d="M-64 -4 C-56 -42 -16 -74 46 -88 C62 -92 70 -80 62 -74 C34 -56 50 -28 62 -4Z"
          fill={`url(#${u}ge)`}
        />
        <path
          d="M-74 -10 L-64 6 L-52 -8 L-40 6 L-28 -8 L-16 6 L-4 -8 L8 6 L20 -8 L32 6 L44 -8 L56 6 L68 -8 L74 6 L72 -18 Q0 -34 -72 -18Z"
          fill="#e53935"
        />
        <circle cx="64" cy="-78" r="11" fill="#f9d36b" />
      </g>
    );
  if (slug === "touca-mamae-noel")
    return (
      <g stroke={INK} strokeWidth="3" strokeLinejoin="round">
        <defs>
          <Lg id={`${u}tm`} from="#ef5350" to="#b71c1c" />
        </defs>
        <path d="M-62 2 C-64 -58 64 -58 62 2Z" fill={`url(#${u}tm)`} />
        {Array.from({ length: 9 }, (_, i) => (
          <circle key={i} cx={-64 + i * 16} cy="2" r="9" fill="#fff" />
        ))}
        <Holly x={34} y={-22} s={1.1} />
      </g>
    );
  if (slug === "bone-aviks" || slug === "bone-aba-reta") {
    const navy = slug === "bone-aviks";
    return (
      <g stroke={INK} strokeWidth="3" strokeLinejoin="round">
        <defs>
          <Lg id={`${u}bn`} from={navy ? "#2b5a85" : "#ef5350"} to={navy ? "#10243a" : "#b71c1c"} />
        </defs>
        <path d="M-64 2 C-64 -62 64 -62 64 2Z" fill={`url(#${u}bn)`} />
        <path d="M0 -46 V0 M-34 -38 Q-30 -18 -32 0 M34 -38 Q30 -18 32 0" stroke={INK} strokeOpacity=".35" strokeWidth="2" fill="none" />
        <circle cx="0" cy="-46" r="5" fill={navy ? "#c5a15b" : "#fff"} />
        {navy && (
          <text x="0" y="-14" textAnchor="middle" fontSize="26" fontWeight="800" fill="#c5a15b" stroke="none" fontFamily="Georgia, serif">
            A
          </text>
        )}
        {navy ? (
          <path d="M-58 0 Q0 28 58 0 Q0 12 -58 0Z" fill="#0b1a2b" />
        ) : (
          <rect x="-74" y="-4" width="148" height="11" rx="4" fill="#1a1a1a" />
        )}
      </g>
    );
  }
  if (slug === "bone-preto")
    // Todo preto, copa alta e estruturada, aba reta (estilo street/New Era, sem logotipo).
    return (
      <g stroke={INK} strokeWidth="3" strokeLinejoin="round">
        <defs>
          <Lg id={`${u}bnne`} from="#2e2e31" to="#0b0b0c" />
        </defs>
        <path d="M-66 8 L-64 -36 C-60 -70 60 -70 64 -36 L66 8Z" fill={`url(#${u}bnne)`} />
        <path d="M0 -66 V6 M-36 -58 Q-34 -24 -36 6 M36 -58 Q34 -24 36 6" stroke="#fff" strokeOpacity=".1" strokeWidth="2" fill="none" />
        <circle cx="0" cy="-66" r="5" fill="#141416" />
        <rect x="-78" y="4" width="156" height="11" rx="3" fill="#111113" />
        <path d="M-74 9 H74" stroke="#fff" strokeOpacity=".12" strokeWidth="1.5" />
      </g>
    );
  const team = slug ? TEAM_CAPS[slug] : undefined;
  if (team)
    // Bonés nas cores dos times: mesma forma do boné branco, só cores e listras (sem escudo).
    return (
      <g stroke={INK} strokeWidth="3" strokeLinejoin="round">
        <defs>
          <Lg id={`${u}tc`} from={tone(team.crown, 1.15)} to={team.crown} />
          <clipPath id={`${u}tcc`}>
            <path d="M-70 10 C-74 -74 74 -74 70 10Z" />
          </clipPath>
        </defs>
        <path d="M-70 10 C-74 -74 74 -74 70 10Z" fill={`url(#${u}tc)`} />
        <g clipPath={`url(#${u}tcc)`} stroke="none">
          {team.vstripes && [-48, -24, 0, 24, 48].map((x) => <rect key={x} x={x - 6} y="-80" width="12" height="92" fill={team.vstripes} />)}
          {team.bands?.map((c, i) => <rect key={i} x="-80" y={-26 + i * 7} width="160" height="7" fill={c} />)}
        </g>
        <path d="M-70 10 C-74 -74 74 -74 70 10Z" fill="none" />
        <path d="M0 -60 V8 M-38 -48 Q-34 -20 -36 8 M38 -48 Q34 -20 36 8" stroke={team.detail} strokeOpacity={0.45} strokeWidth="2" fill="none" />
        <circle cx="0" cy="-60" r="5.5" fill={team.detail} />
        <path d="M-64 8 Q0 38 64 8 Q0 20 -64 8Z" fill={team.brim} />
      </g>
    );
  if (slug === "bone-branco")
    return (
      <g stroke={INK} strokeWidth="3" strokeLinejoin="round">
        <defs>
          <Lg id={`${u}bnpb`} from="#ffffff" to="#d5dbe3" />
        </defs>
        {/* copa funda: desce mais nas laterais */}
        <path d="M-70 10 C-74 -74 74 -74 70 10Z" fill={`url(#${u}bnpb)`} />
        <path d="M0 -60 V8 M-38 -48 Q-34 -20 -36 8 M38 -48 Q34 -20 36 8" stroke={INK} strokeOpacity={0.3} strokeWidth="2" fill="none" />
        <path d="M-66 -6 Q0 -16 66 -6" stroke="#1d1d1f" strokeWidth="3" fill="none" />
        <circle cx="0" cy="-60" r="5.5" fill="#1d1d1f" />
        <path d="M-64 8 Q0 38 64 8 Q0 20 -64 8Z" fill="#e5e9ef" />
      </g>
    );
  if (slug === "chapeu-panama")
    return (
      <g stroke={INK} strokeWidth="3" strokeLinejoin="round">
        <ellipse cx="0" cy="0" rx="84" ry="13" fill="#e8d5a3" />
        <path d="M-46 0 C-48 -40 -36 -54 0 -54 C36 -54 48 -40 46 0Z" fill="#efdfb4" />
        <path d="M-46 -14 C-16 -10 16 -10 46 -14 L46 -2 C16 2 -16 2 -46 -2Z" fill="#2a2a2a" />
        <path d="M-18 -50 Q0 -42 18 -50" stroke="#a88b4f" strokeWidth="2.5" fill="none" />
        <path d="M-60 6 Q-40 2 -20 4 M20 4 Q40 2 60 6" stroke="#a88b4f" strokeWidth="2" fill="none" />
      </g>
    );
  if (slug === "chapeu-cowboy")
    return (
      <g stroke={INK} strokeWidth="3" strokeLinejoin="round">
        <defs>
          <Lg id={`${u}cb`} from="#a0673b" to="#5d3a1e" />
        </defs>
        <path d="M-92 -18 C-80 4 -40 10 0 10 C40 10 80 4 92 -18 C76 -6 50 -2 0 -2 C-50 -2 -76 -6 -92 -18Z" fill={`url(#${u}cb)`} />
        <path d="M-44 -2 C-50 -40 -34 -60 -14 -56 Q0 -46 14 -56 C34 -60 50 -40 44 -2Z" fill={`url(#${u}cb)`} />
        <path d="M-44 -14 C-14 -8 14 -8 44 -14 L44 -4 C14 2 -14 2 -44 -4Z" fill="#3b2412" />
        <circle cx="30" cy="-9" r="4" fill="#c5a15b" />
      </g>
    );
  if (slug === "boina")
    return (
      <g stroke={INK} strokeWidth="3" strokeLinejoin="round">
        <defs>
          <Lg id={`${u}bo`} from="#a23b4f" to="#5a1a28" />
        </defs>
        <path d="M-70 2 C-80 -34 -30 -58 20 -52 C62 -46 84 -22 70 2 Q0 12 -70 2Z" fill={`url(#${u}bo)`} transform="rotate(-6)" />
        <path d="M2 -54 q2 -10 8 -12" stroke={INK} strokeWidth="4" fill="none" strokeLinecap="round" />
        <path d="M-40 -30 C-20 -44 10 -46 30 -40" stroke="#fff" strokeOpacity=".25" strokeWidth="5" fill="none" strokeLinecap="round" />
      </g>
    );
  if (slug === "chapeu-pescador")
    return (
      <g stroke={INK} strokeWidth="3" strokeLinejoin="round">
        <path d="M-80 12 L-50 -8 L50 -8 L80 12 Q0 24 -80 12Z" fill="#cbb98e" />
        <path d="M-50 -6 L-42 -48 Q0 -58 42 -48 L50 -6Z" fill="#ddcca2" />
        <path d="M-48 -16 L48 -16" stroke="#8c7a52" strokeWidth="2" />
        <path d="M-66 8 Q0 18 66 8" stroke="#8c7a52" strokeWidth="2" strokeDasharray="5 4" fill="none" />
      </g>
    );
  if (slug === "cartola")
    return (
      <g stroke={INK} strokeWidth="3" strokeLinejoin="round">
        <rect x="-42" y="-62" width="84" height="62" rx="6" fill="#2a2a2a" />
        <rect x="-42" y="-20" width="84" height="12" fill="#c62828" />
        <ellipse cx="0" cy="0" rx="72" ry="11" fill="#2a2a2a" />
        <path
          d="M-28 -54 V-28"
          stroke="#fff"
          strokeOpacity=".25"
          strokeWidth="6"
          strokeLinecap="round"
        />
        <Holly x={28} y={-18} s={1} />
      </g>
    );
  if (slug === "coroa-estrela")
    return (
      <g stroke={INK} strokeWidth="3" strokeLinejoin="round">
        <defs>
          <Lg id={`${u}cr`} from="#ffe082" to="#e0a800" />
        </defs>
        <path
          d="M-50 4 L-56 -40 L-30 -20 L-14 -52 L0 -26 L14 -52 L30 -20 L56 -40 L50 4 Q0 -6 -50 4Z"
          fill={`url(#${u}cr)`}
        />
        {[
          [-28, -6, "#e53935"],
          [0, -10, "#42a5f5"],
          [28, -6, "#43a047"],
        ].map(([x, y, col]) => (
          <circle key={x} cx={x} cy={y} r="6" fill={col as string} />
        ))}
        <polygon points={starPoints(0, -64, 13)} fill="#fff6c8" />
      </g>
    );
  const band = HEADBAND[slug ?? ""];
  if (band)
    return (
      <g stroke={INK} strokeWidth="3" strokeLinejoin="round">
        <path d="M-76 -2 Q0 -24 76 -2 L76 12 Q0 -10 -76 12Z" fill={band.fill} />
        <path d="M-60 -2 Q0 -18 60 -2" stroke="#fff" strokeOpacity=".35" strokeWidth="3" fill="none" />
        {band.knot && (
          <>
            <path d="M70 2 q16 6 22 24 q-12 -4 -18 -14Z" fill={band.fill} />
            <path d="M72 6 q20 -2 30 12 q-14 2 -24 -6Z" fill={band.fill} />
          </>
        )}
        {band.bow && <path d="M38 -10 l-10 -9 v18Z M38 -10 l10 -9 v18Z" fill={band.fill} />}
      </g>
    );
  if (slug === "touca-natacao")
    return (
      <g stroke={INK} strokeWidth="3" strokeLinejoin="round">
        <defs>
          <Lg id={`${u}tn`} from="#38bdf8" to="#1d6fd1" />
        </defs>
        <path d="M-76 10 C-80 -70 80 -70 76 10 Q0 -4 -76 10Z" fill={`url(#${u}tn)`} />
        <path d="M-40 -38 C-20 -52 10 -54 28 -48" stroke="#fff" strokeOpacity=".5" strokeWidth="6" fill="none" strokeLinecap="round" />
      </g>
    );
  if (slug === "viseira")
    return (
      <g stroke={INK} strokeWidth="3" strokeLinejoin="round">
        <path d="M-76 -2 Q0 -24 76 -2 L76 10 Q0 -12 -76 10Z" fill="#1ec8c0" />
        <path d="M-56 6 Q0 -6 56 6 Q46 17 0 18 Q-46 17 -56 6Z" fill="#14a39c" />
        <path d="M-36 10 Q0 5 36 10" stroke="#fff" strokeOpacity=".45" strokeWidth="3" fill="none" />
      </g>
    );
  if (slug === "capacete-ciclismo")
    return (
      <g stroke={INK} strokeWidth="3" strokeLinejoin="round">
        <defs>
          <Lg id={`${u}cc`} from="#fde047" to="#eab308" />
        </defs>
        <path d="M-82 8 C-84 -74 84 -74 82 8 Q0 -6 -82 8Z" fill={`url(#${u}cc)`} />
        {[-34, -12, 12, 34].map((x) => (
          <path key={x} d={`M${x} -48 Q${x * 1.15} -26 ${x * 1.25} -10`} stroke="#1d1d1f" strokeWidth="6" strokeLinecap="round" fill="none" />
        ))}
        <path d="M-82 8 Q0 -6 82 8" stroke="#1d4ed8" strokeWidth="6" fill="none" />
      </g>
    );
  return null;
}

/** Faixas de cabeça (ficam na testa, abaixo da linha do cabelo). */
const HEADBAND: Record<string, { fill: string; knot?: boolean; bow?: boolean }> = {
  "faixa-luta": { fill: "#d62839", knot: true },
  testeira: { fill: "#b6f03c" },
  "faixa-cabelo": { fill: "#b9a3e8", bow: true },
};

/** O Vicks: menino ou menina, penteado, cor do corpo e do cabelo, com cenário e itens. */
export function Avatar({
  look,
  className,
  title,
  animated = false,
  crop = false,
  expression,
  treat,
  bare = false,
}: {
  look: AvatarLook;
  className?: string;
  title?: string;
  /** Acena, pisca e balança (usado na bolinha da tela inicial). */
  animated?: boolean;
  /** Enquadra só a cabeça e o tronco, para ícones redondos. */
  crop?: boolean;
  /** Humor do bichinho virtual: muda o rosto, os efeitos e o jeito de se mexer. */
  expression?: Expression;
  /** Emoji da comida mostrado na expressão "comendo". */
  treat?: string;
  /** Sem o quadro de fundo (para jogos e cenas onde o Vicks anda solto). */
  bare?: boolean;
}) {
  const expr = expression ?? "normal";
  const wave = animated && (expr === "normal" || expr === "feliz");
  const motion = animated ? (BODY_MOTION[expr] ?? "vicks-bob") : undefined;
  const u = `a${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  const eq = look.equipped;
  const body = (BODY_COLORS[look.color] ?? BODY_COLORS.azul).fill;
  const outline = tone(body, 0.45);
  const hc = (HAIR_COLORS[look.hairColor] ?? HAIR_COLORS.preto).fill;
  const hair = hairParts(look.hair, {
    h: hc,
    o: tone(hc, 0.55),
    l: tone(hc, 1.45),
  });
  const hat = HAT[look.hair] ?? HAT.mechas;
  const full = FULL_OUTFITS.has(eq.roupa ?? "");
  return (
    <svg
      viewBox={crop ? "-92 -112 184 184" :`${VB.x} ${VB.y} ${VB.w} ${VB.h}`}
      className={cn("block", className)}
      role="img"
      aria-label={title ?? "Seu Vicks"}
    >
      <defs>
        <clipPath id={`${u}frame`}>
          <rect x={VB.x} y={VB.y} width={VB.w} height={VB.h} rx="26" />
        </clipPath>
      </defs>
      <g clipPath={bare ? undefined : `url(#${u}frame)`}>
        {!bare && <Background slug={eq.fundo} u={u} />}
        <ellipse
          cx="0"
          cy="104"
          rx="44"
          ry="5.5"
          fill="#0b1a2b"
          opacity=".15"
        />
        <g className={motion}>
          <g transform={`translate(0 ${-LIFT})`}>{!(eq.cabeca && look.hair === "coque") && hair.back}</g>
          {/* perninhas e pezinhos (na altura do chão; o resto do corpo fica LIFT acima) */}
          {FEET.map((cx) => (
            <g key={cx}>
              {wave && (
                // Pezinhos marchando: um sobe enquanto o outro desce.
                <animateTransform attributeName="transform" type="translate" values="0 0; 0 -4; 0 0" dur="0.9s" begin={cx < 0 ? "0s" : "0.45s"} repeatCount="indefinite" />
              )}
              <rect
                x={cx - 8}
                y="66"
                width="16"
                height="34"
                rx="8"
                fill={body}
                stroke={outline}
                strokeWidth="2.5"
              />
              <ellipse
                cx={cx + (cx < 0 ? -2 : 2)}
                cy="101"
                rx="10"
                ry="5"
                fill={body}
                stroke={outline}
                strokeWidth="2.5"
              />
            </g>
          ))}
          {!full && <BottomsLegs slug={eq.calca} outline={outline} />}
          <g transform={`translate(0 ${-LIFT})`}>
          {/* bracinhos */}
          {(wave ? [-1] : [-1, 1]).map((s) => (
            <g key={s}>
              {wave && (
                // Bracinho esquerdo balançando junto com o aceno.
                <animateTransform attributeName="transform" type="rotate" values="0 -46 40; 14 -46 40; 0 -46 40" dur="1.1s" repeatCount="indefinite" />
              )}
              <ellipse
                cx={s * 54}
                cy="52"
                rx="8"
                ry="15"
                transform={`rotate(${-s * 30} ${s * 54} 52)`}
                fill={SLEEVE[eq.roupa ?? ""] ?? body}
                stroke={outline}
                strokeWidth="2.5"
              />
              <circle
                cx={s * 61}
                cy="64"
                r="6.5"
                fill={body}
                stroke={outline}
                strokeWidth="2.5"
              />
            </g>
          ))}
          <path d={BODY} fill={body} stroke={outline} strokeWidth="3" />
          <path
            d="M-36 -10 C-36 -18 -32 -26 -28 -30"
            stroke="#fff"
            strokeWidth="5"
            fill="none"
            strokeLinecap="round"
            opacity=".45"
          />
          {eq.roupa && DRESSES[eq.roupa] ? <Dress slug={eq.roupa} u={u} outline={outline} /> : <Outfit slug={eq.roupa} u={u} outline={outline} />}
          {!full && <BottomsTorso slug={eq.calca} u={u} outline={outline} />}
          </g>
          <Shoes slug={eq.sapatos} />
          <g transform={`translate(0 ${-LIFT})`}>
          {hair.front}
          {!eq.cabeca && <Bow slug={eq.laco} y={hat.y - 12} />}
          {expr === "doente" && <ellipse cx="0" cy="8" rx="44" ry="34" fill="#9ccc65" opacity=".22" />}
          <Face girl={look.base === "mulher"} blink={animated} expr={expr} />
          {wave && (
            // Braço direito acenando: gira a partir do ombro (animação SVG).
            <g transform="translate(46 34)">
              <g>
                <animateTransform attributeName="transform" type="rotate" values="20;48;20" dur="1.1s" repeatCount="indefinite" />
                <ellipse cx="0" cy="-15" rx="8" ry="15" fill={SLEEVE[eq.roupa ?? ""] ?? body} stroke={outline} strokeWidth="2.5" />
                <circle cx="0" cy="-31" r="7" fill={body} stroke={outline} strokeWidth="2.5" />
              </g>
            </g>
          )}
          <Accessory slug={eq.acessorio} u={u} body={body} outline={outline} />
          <Equipment slug={eq.equipamento} u={u} />
          {eq.cabeca && (
            <g
              transform={`translate(0 ${hat.y + (HAT_FIT[eq.cabeca]?.dy ?? 0)}) scale(${hat.s * (HAT_FIT[eq.cabeca]?.ds ?? 1)})`}
            >
              <HatShape slug={eq.cabeca} u={u} />
            </g>
          )}
          {expr === "comendo" && <MoodFx expr={expr} treat={treat} />}
          {(expr === "doente" || expr === "machucado") && <MoodFx expr={expr} />}
          </g>
        </g>
        {expr !== "comendo" && expr !== "doente" && expr !== "machucado" && (
          <g transform={`translate(0 ${-LIFT})`}>
            <MoodFx expr={expr} />
          </g>
        )}
      </g>
    </svg>
  );
}
