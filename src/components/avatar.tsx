import { useId } from "react";
import { STARS, avatarImage, type AvatarLook, type Tier } from "@/lib/gamificacao/catalogo";
import { cn } from "@/lib/cn";

/** Estrela do calendário (ouro, prata, bronze ou azul); sem tier = contorno vazio. */
export function StarIcon({ tier, className, title }: { tier: Tier | null; className?: string; title?: string }) {
  const s = tier ? STARS[tier] : null;
  return (
    <svg viewBox="0 0 24 24" className={cn("size-6", className)} role="img" aria-label={title ?? s?.label ?? "Sem estrela"}>
      <path
        d="M12 2.2l2.95 6.1 6.7.9-4.9 4.6 1.2 6.6L12 17.2l-5.95 3.2 1.2-6.6-4.9-4.6 6.7-.9z"
        fill={s ? s.fill : "none"}
        stroke={s ? s.stroke : "currentColor"}
        strokeWidth={s ? 1.2 : 1.4}
        strokeLinejoin="round"
        opacity={s ? 1 : 0.35}
      />
      {s && <path d="M9.2 8.6l1.3-2.4" stroke="#fff" strokeOpacity=".7" strokeWidth="1.2" strokeLinecap="round" />}
    </svg>
  );
}

// Tela das ilustrações (public/avatares/*.png): 240 × 224, personagem centralizado e apoiado na base.
const W = 240;
const H = 224;
const INK = "#3b2416";
const T = 44; // espaço acima da cabeça para chapéus altos // contorno marrom, igual ao das ilustrações

/** Medidas de cada estilo de cabelo, para encaixar chapéus, óculos e golas. */
const GEO = {
  "homem-liso": { cx: 118, brim: 52, hatW: 156, eyeY: 101, eyeL: 96, eyeR: 143, neck: 166 },
  "homem-afro": { cx: 118, brim: 50, hatW: 156, eyeY: 103, eyeL: 93, eyeR: 143, neck: 166 },
  "mulher-liso": { cx: 120, brim: 60, hatW: 164, eyeY: 104, eyeL: 93, eyeR: 148, neck: 170 },
  "mulher-afro": { cx: 120, brim: 56, hatW: 172, eyeY: 106, eyeL: 93, eyeR: 148, neck: 172 },
} as const;
type Geo = (typeof GEO)[keyof typeof GEO];

const starPoints = (cx: number, cy: number, r: number, inner = 0.45) =>
  Array.from({ length: 10 }, (_, i) => {
    const a = (Math.PI / 5) * i - Math.PI / 2;
    const rr = i % 2 ? r * inner : r;
    return `${(cx + rr * Math.cos(a)).toFixed(1)},${(cy + rr * Math.sin(a)).toFixed(1)}`;
  }).join(" ");

function Lg({ id, from, to, x2 = 0, y2 = 1 }: { id: string; from: string; to: string; x2?: number; y2?: number }) {
  return (
    <linearGradient id={id} x1="0" y1="0" x2={x2} y2={y2}>
      <stop offset="0" stopColor={from} />
      <stop offset="1" stopColor={to} />
    </linearGradient>
  );
}

function Holly({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} stroke={INK} strokeWidth="1.5" strokeLinejoin="round">
      <path d="M0 0 C-6 -6 -14 -4 -18 -10 C-12 -10 -10 -16 -4 -14 C-6 -8 -2 -4 0 0Z" fill="#2e7d32" />
      <path d="M0 0 C6 -6 14 -4 18 -10 C12 -10 10 -16 4 -14 C6 -8 2 -4 0 0Z" fill="#43a047" />
      <circle cx="-3.5" cy="-1" r="3.6" fill="#e53935" />
      <circle cx="3.5" cy="-1" r="3.6" fill="#e53935" />
      <circle cx="0" cy="-5.5" r="3.6" fill="#d32f2f" />
    </g>
  );
}

// ---------------------------------------------------------------------------
// Cenários (240 × 224)
// ---------------------------------------------------------------------------
function Background({ slug, u }: { slug?: string; u: string }) {
  if (slug === "fundo-neve")
    return (
      <g>
        <defs>
          <Lg id={`${u}sky`} from="#0b1a3a" to="#3a5d8f" />
          <radialGradient id={`${u}moon`}>
            <stop offset="0" stopColor="#fffbe6" />
            <stop offset="1" stopColor="#fffbe6" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect y={-T} width={W} height={H + T} fill={`url(#${u}sky)`} />
        <circle cx="200" cy="38" r="32" fill={`url(#${u}moon)`} opacity=".5" />
        <circle cx="200" cy="38" r="14" fill="#fff6d5" />
        {[[22, 28, 1.6], [48, 66, 1], [30, 120, 1.3], [222, 96, 1.4], [14, 170, 1.1], [226, 150, 1]].map(([x, y, r]) => (
          <circle key={`s${x}`} cx={x} cy={y} r={r} fill="#fff" />
        ))}
        {[[34, 40], [214, 120], [20, 92], [222, 190], [16, 196], [60, 14]].map(([x, y]) => (
          <path key={`f${x}`} d={`M${x - 4} ${y}h8M${x} ${y - 4}v8M${x - 3} ${y - 3}l6 6M${x + 3} ${y - 3}l-6 6`} stroke="#fff" strokeWidth="1.2" strokeLinecap="round" opacity=".85" />
        ))}
        <path d="M0 184 Q50 170 104 182 T240 176 V224 H0Z" fill="#cfe0f2" />
      </g>
    );
  if (slug === "fundo-arvore")
    return (
      <g>
        <defs>
          <Lg id={`${u}wall`} from="#fff3df" to="#f3d9b5" />
          <Lg id={`${u}tree`} from="#3f8f5f" to="#1f5c3a" />
        </defs>
        <rect y={-T} width={W} height={H + T} fill={`url(#${u}wall)`} />
        <path d="M0 20 Q30 32 60 20 T120 20 T180 20 T240 20" stroke="#2f6b4f" strokeWidth="5" fill="none" />
        {[14, 44, 74, 104, 134, 164, 194, 224].map((x, i) => (
          <circle key={x} cx={x} cy={i % 2 ? 28 : 24} r="3.5" fill={["#e53935", "#f9d36b", "#42a5f5", "#ab47bc"][i % 4]} />
        ))}
        <g transform="translate(212 0)">
          <polygon points="0,52 -22,96 22,96" fill={`url(#${u}tree)`} />
          <polygon points="0,76 -28,130 28,130" fill={`url(#${u}tree)`} />
          <polygon points="0,104 -34,170 34,170" fill={`url(#${u}tree)`} />
          {[[-8, 88, "#e53935"], [10, 114, "#42a5f5"], [-14, 124, "#f9d36b"], [16, 150, "#e53935"], [-20, 158, "#ab47bc"]].map(([x, y, c]) => (
            <circle key={`${x}-${y}`} cx={x} cy={y} r="4.5" fill={c as string} />
          ))}
          <polygon points={starPoints(0, 50, 11)} fill="#f9d36b" stroke="#c99a1e" strokeWidth="1" />
        </g>
        <g transform="translate(10 186)">
          <rect width="26" height="20" rx="2" fill="#e53935" />
          <rect x="11" width="4" height="20" fill="#f9d36b" />
        </g>
      </g>
    );
  return (
    <g>
      <defs>
        <Lg id={`${u}bg`} from="#eaf2fb" to="#c9d9ec" />
      </defs>
      <rect y={-T} width={W} height={H + T} fill={`url(#${u}bg)`} />
      {[[34, 44, 20], [206, 64, 26], [190, 170, 14], [30, 160, 12]].map(([x, y, r]) => (
        <circle key={x} cx={x} cy={y} r={r} fill="#fff" opacity=".45" />
      ))}
    </g>
  );
}

// ---------------------------------------------------------------------------
// Roupas por cima do moletom (cobrem dos ombros para baixo)
// ---------------------------------------------------------------------------
function Outfit({ slug, g, u }: { slug?: string; g: Geo; u: string }) {
  const c = g.cx;
  const torso = `M${c - 104} ${H + 2} C${c - 100} ${H - 26} ${c - 80} ${g.neck + 6} ${c - 40} ${g.neck + 2} Q${c} ${g.neck + 20} ${c + 40} ${g.neck + 2} C${c + 80} ${g.neck + 6} ${c + 100} ${H - 26} ${c + 104} ${H + 2}Z`;
  if (slug === "sueter-natalino")
    return (
      <g stroke={INK} strokeWidth="2.5" strokeLinejoin="round">
        <defs>
          <Lg id={`${u}sw`} from="#ef5350" to="#c62828" />
        </defs>
        <path d={torso} fill={`url(#${u}sw)`} />
        <path d={`M${c - 42} ${g.neck + 4} Q${c} ${g.neck + 24} ${c + 42} ${g.neck + 4} L${c + 46} ${g.neck + 12} Q${c} ${g.neck + 36} ${c - 46} ${g.neck + 12}Z`} fill="#fdf3e1" />
        <rect x={c - 100} y={H - 26} width="200" height="14" fill="#fdf3e1" />
        {[-72, -36, 0, 36, 72].map((dx) => (
          <path key={dx} d={`M${c + dx} ${H - 24}v10M${c + dx - 5} ${H - 19}h10`} stroke="#2e7d32" strokeWidth="2" strokeLinecap="round" />
        ))}
      </g>
    );
  if (slug === "traje-noel")
    return (
      <g stroke={INK} strokeWidth="2.5" strokeLinejoin="round">
        <defs>
          <Lg id={`${u}sn`} from="#ef5350" to="#b71c1c" />
        </defs>
        <path d={torso} fill={`url(#${u}sn)`} />
        <rect x={c - 7} y={g.neck + 14} width="14" height={H - g.neck} fill="#fff" />
        <rect x={c - 102} y={H - 18} width="204" height="10" fill="#2a2a2a" />
        <rect x={c - 11} y={H - 21} width="22" height="16" rx="3" fill="none" stroke="#f9d36b" strokeWidth="3.5" />
        <path d={`M${c - 46} ${g.neck + 2} Q${c} ${g.neck + 26} ${c + 46} ${g.neck + 2} Q${c + 50} ${g.neck + 14} ${c + 40} ${g.neck + 20} Q${c} ${g.neck + 40} ${c - 40} ${g.neck + 20} Q${c - 50} ${g.neck + 14} ${c - 46} ${g.neck + 2}Z`} fill="#fff" />
      </g>
    );
  if (slug === "colete-elfo")
    return (
      <g stroke={INK} strokeWidth="2.5" strokeLinejoin="round">
        <defs>
          <Lg id={`${u}ev`} from="#4caf50" to="#1b5e20" />
        </defs>
        <path d={torso} fill="#e53935" />
        <path d={`M${c - 84} ${H + 2} C${c - 80} ${H - 26} ${c - 62} ${g.neck + 10} ${c - 34} ${g.neck + 6} L${c} ${H + 2}Z M${c + 84} ${H + 2} C${c + 80} ${H - 26} ${c + 62} ${g.neck + 10} ${c + 34} ${g.neck + 6} L${c} ${H + 2}Z`} fill={`url(#${u}ev)`} />
        <path d={`M${c - 40} ${g.neck + 4} l8 12 7 -10 7 12 6 -12 6 12 7 -12 7 10 8 -12 Q${c} ${g.neck + 20} ${c - 40} ${g.neck + 4}Z`} fill="#fff" />
        {[0, 1].map((k) => (
          <circle key={k} cx={c + (k ? 14 : -14)} cy={H - 20} r="4" fill="#f9d36b" />
        ))}
      </g>
    );
  return null;
}

// ---------------------------------------------------------------------------
// Acessórios
// ---------------------------------------------------------------------------
function Accessory({ slug, g, u }: { slug?: string; g: Geo; u: string }) {
  const c = g.cx;
  if (slug === "cachecol-listrado")
    return (
      <g stroke={INK} strokeWidth="2.5" strokeLinejoin="round">
        <defs>
          <pattern id={`${u}st`} width="12" height="12" patternUnits="userSpaceOnUse" patternTransform="rotate(70)">
            <rect width="12" height="12" fill="#e53935" stroke="none" />
            <rect width="5" height="12" fill="#fff" stroke="none" />
          </pattern>
        </defs>
        <path d={`M${c + 14} ${g.neck + 10} l22 0 l6 46 l-26 2Z`} fill={`url(#${u}st)`} />
        <path d={`M${c - 50} ${g.neck - 6} Q${c} ${g.neck + 18} ${c + 50} ${g.neck - 6} L${c + 52} ${g.neck + 10} Q${c} ${g.neck + 36} ${c - 52} ${g.neck + 10}Z`} fill={`url(#${u}st)`} />
        <path d={`M${c + 20} ${g.neck + 58} v8 M${c + 27} ${g.neck + 58} v8 M${c + 34} ${g.neck + 57} v8 M${c + 41} ${g.neck + 56} v8`} stroke="#e53935" strokeWidth="2.5" />
      </g>
    );
  if (slug === "oculos-estrela")
    return (
      <g strokeLinejoin="round">
        {[g.eyeL, g.eyeR].map((x) => (
          <g key={x}>
            <polygon points={starPoints(x, g.eyeY, 24, 0.55)} fill="#f9d36b" fillOpacity=".22" stroke={INK} strokeWidth="6" />
            <polygon points={starPoints(x, g.eyeY, 24, 0.55)} fill="none" stroke="#f9c22e" strokeWidth="3.5" />
          </g>
        ))}
        <path d={`M${g.eyeL + 14} ${g.eyeY - 6} Q${(g.eyeL + g.eyeR) / 2} ${g.eyeY - 14} ${g.eyeR - 14} ${g.eyeY - 6}`} stroke="#f9c22e" strokeWidth="4" fill="none" />
      </g>
    );
  if (slug === "gravata-azevinho")
    return (
      <g stroke={INK} strokeWidth="2.5" strokeLinejoin="round">
        <path d={`M${c} ${g.neck + 18} L${c - 22} ${g.neck + 6} Q${c - 27} ${g.neck + 18} ${c - 22} ${g.neck + 30}Z M${c} ${g.neck + 18} L${c + 22} ${g.neck + 6} Q${c + 27} ${g.neck + 18} ${c + 22} ${g.neck + 30}Z`} fill="#2e7d32" />
        <Holly x={c} y={g.neck + 22} s={0.75} />
      </g>
    );
  return null;
}

// ---------------------------------------------------------------------------
// Chapéus (desenhados com aba no y = 0 e largura 150, depois escalados ao cabelo)
// ---------------------------------------------------------------------------
function HatShape({ slug, u }: { slug?: string; u: string }) {
  if (slug === "gorro-noel")
    return (
      <g stroke={INK} strokeWidth="2.5" strokeLinejoin="round">
        <defs>
          <Lg id={`${u}gn`} from="#ef5350" to="#b71c1c" />
          <Lg id={`${u}fur`} from="#ffffff" to="#dfe7f0" />
        </defs>
        <path d="M-66 0 C-62 -56 8 -86 52 -60 C76 -46 90 -20 96 14 L82 16 C76 -10 66 -26 52 -34 C24 -48 -32 -40 -66 0Z" fill={`url(#${u}gn)`} />
        <path d="M-30 -40 C-10 -58 20 -60 36 -54" stroke="#fff" strokeOpacity=".4" strokeWidth="5" fill="none" strokeLinecap="round" />
        <rect x="-80" y="-14" width="160" height="28" rx="14" fill={`url(#${u}fur)`} />
        <circle cx="92" cy="22" r="14" fill={`url(#${u}fur)`} />
      </g>
    );
  if (slug === "tiara-rena")
    return (
      <g strokeLinecap="round" strokeLinejoin="round">
        <g stroke={INK} strokeWidth="11" fill="none">
          <path d="M-42 -14 C-50 -40 -52 -58 -44 -80 M-48 -46 C-60 -52 -68 -56 -74 -68 M-48 -62 C-40 -66 -34 -72 -32 -82" />
          <path d="M42 -14 C50 -40 52 -58 44 -80 M48 -46 C60 -52 68 -56 74 -68 M48 -62 C40 -66 34 -72 32 -82" />
        </g>
        <g stroke="#a1724f" strokeWidth="6" fill="none">
          <path d="M-42 -14 C-50 -40 -52 -58 -44 -80 M-48 -46 C-60 -52 -68 -56 -74 -68 M-48 -62 C-40 -66 -34 -72 -32 -82" />
          <path d="M42 -14 C50 -40 52 -58 44 -80 M48 -46 C60 -52 68 -56 74 -68 M48 -62 C40 -66 34 -72 32 -82" />
        </g>
        <path d="M-70 4 Q0 -36 70 4" stroke={INK} strokeWidth="8" fill="none" />
        <path d="M-70 4 Q0 -36 70 4" stroke="#7b4a2e" strokeWidth="4" fill="none" />
        <ellipse cx="-62" cy="-6" rx="12" ry="7" fill="#a1724f" stroke={INK} strokeWidth="2" transform="rotate(-35 -62 -6)" />
        <ellipse cx="62" cy="-6" rx="12" ry="7" fill="#a1724f" stroke={INK} strokeWidth="2" transform="rotate(35 62 -6)" />
        <Holly x={0} y={-16} s={1.1} />
      </g>
    );
  if (slug === "gorro-elfo")
    return (
      <g stroke={INK} strokeWidth="2.5" strokeLinejoin="round">
        <defs>
          <Lg id={`${u}ge`} from="#66bb6a" to="#1b5e20" x2={1} y2={1} />
        </defs>
        <path d="M-64 -4 C-56 -42 -16 -74 46 -88 C62 -92 70 -80 62 -74 C34 -56 50 -28 62 -4Z" fill={`url(#${u}ge)`} />
        <path d="M-74 -10 L-64 6 L-52 -8 L-40 6 L-28 -8 L-16 6 L-4 -8 L8 6 L20 -8 L32 6 L44 -8 L56 6 L68 -8 L74 6 L72 -18 Q0 -34 -72 -18Z" fill="#e53935" />
        <circle cx="64" cy="-78" r="11" fill="#f9d36b" />
        <path d="M58 -76 h12" strokeWidth="2" />
      </g>
    );
  if (slug === "coroa-estrela")
    return (
      <g stroke={INK} strokeWidth="2.5" strokeLinejoin="round">
        <defs>
          <Lg id={`${u}cr`} from="#ffe082" to="#e0a800" />
        </defs>
        <path d="M-50 4 L-56 -40 L-30 -20 L-14 -52 L0 -26 L14 -52 L30 -20 L56 -40 L50 4 Q0 -6 -50 4Z" fill={`url(#${u}cr)`} />
        {[[-28, -6, "#e53935"], [0, -10, "#42a5f5"], [28, -6, "#43a047"]].map(([x, y, col]) => (
          <circle key={x} cx={x} cy={y} r="6" fill={col as string} />
        ))}
        <polygon points={starPoints(0, -64, 13)} fill="#fff6c8" />
      </g>
    );
  return null;
}

function Hat({ slug, g, u }: { slug?: string; g: Geo; u: string }) {
  if (!slug) return null;
  return (
    <g transform={`translate(${g.cx} ${g.brim}) scale(${g.hatW / 150})`}>
      <HatShape slug={slug} u={u} />
    </g>
  );
}

/** Avatar ilustrado (homem/mulher, cabelo liso/afro, 5 tons de pele) com cenário e itens por cima. */
export function Avatar({ look, className, title }: { look: AvatarLook; className?: string; title?: string }) {
  const u = `a${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  const eq = look.equipped;
  const g = GEO[`${look.base}-${look.hair}`] ?? GEO["homem-liso"];
  return (
    <svg viewBox={`0 ${-T} ${W} ${H + T}`} className={cn("block", className)} role="img" aria-label={title ?? "Seu avatar"}>
      <defs>
        <clipPath id={`${u}clip`}>
          <rect y={-T} width={W} height={H + T} rx="32" />
        </clipPath>
      </defs>
      <g clipPath={`url(#${u}clip)`}>
        <Background slug={eq.fundo} u={u} />
        <image href={avatarImage(look)} width={W} height={H} preserveAspectRatio="xMidYMax meet" />
        <Outfit slug={eq.roupa} g={g} u={u} />
        <Accessory slug={eq.acessorio} g={g} u={u} />
        <Hat slug={eq.cabeca} g={g} u={u} />
      </g>
    </svg>
  );
}
