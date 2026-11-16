import { useId } from "react";
import { SKINS, STARS, type AvatarLook, type Tier } from "@/lib/gamificacao/catalogo";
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

/** Escurece/clareia uma cor hexadecimal (k < 1 escurece, k > 1 clareia). */
function tone(hex: string, k: number) {
  const n = parseInt(hex.slice(1), 16);
  const f = (v: number) => Math.max(0, Math.min(255, Math.round(k > 1 ? v + (255 - v) * (k - 1) : v * k)));
  return `#${[(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => f(v).toString(16).padStart(2, "0")).join("")}`;
}

const starPoints = (cx: number, cy: number, r: number, inner = 0.45) =>
  Array.from({ length: 10 }, (_, i) => {
    const a = (Math.PI / 5) * i - Math.PI / 2;
    const rr = i % 2 ? r * inner : r;
    return `${(cx + rr * Math.cos(a)).toFixed(1)},${(cy + rr * Math.sin(a)).toFixed(1)}`;
  }).join(" ");

/** Gradiente vertical simples (id único por avatar). */
function Lg({ id, from, to, x2 = 0, y2 = 1 }: { id: string; from: string; to: string; x2?: number; y2?: number }) {
  return (
    <linearGradient id={id} x1="0" y1="0" x2={x2} y2={y2}>
      <stop offset="0" stopColor={from} />
      <stop offset="1" stopColor={to} />
    </linearGradient>
  );
}

// ---------------------------------------------------------------------------
// Cenários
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
        <rect width="200" height="220" fill={`url(#${u}sky)`} />
        <circle cx="158" cy="38" r="30" fill={`url(#${u}moon)`} opacity=".5" />
        <circle cx="158" cy="38" r="13" fill="#fff6d5" />
        {[[22, 28, 1.6], [48, 58, 1], [76, 18, 1.3], [118, 30, 1], [186, 72, 1.4], [30, 96, 1.1], [176, 120, 1], [12, 150, 1.3]].map(([x, y, r]) => (
          <circle key={`s${x}`} cx={x} cy={y} r={r} fill="#fff" />
        ))}
        {[[36, 40], [134, 70], [62, 120], [170, 168], [18, 186], [150, 104], [96, 12]].map(([x, y]) => (
          <g key={`f${x}`} stroke="#fff" strokeWidth="1.2" strokeLinecap="round" opacity=".8">
            <path d={`M${x - 4} ${y}h8M${x} ${y - 4}v8M${x - 3} ${y - 3}l6 6M${x + 3} ${y - 3}l-6 6`} />
          </g>
        ))}
        <path d="M0 176 Q40 160 84 172 T200 166 V220 H0Z" fill="#cfe0f2" />
        <path d="M0 192 Q60 178 120 192 T200 186 V220 H0Z" fill="#f4f9ff" />
        <g transform="translate(16 150)">
          <path d="M0 22 L12 10 L24 22 V36 H0Z" fill="#7a3b2e" />
          <path d="M-2 23 L12 8 L26 23" stroke="#fff" strokeWidth="4" fill="none" strokeLinecap="round" />
          <rect x="8" y="26" width="8" height="8" fill="#f9d36b" />
        </g>
      </g>
    );
  if (slug === "fundo-arvore")
    return (
      <g>
        <defs>
          <Lg id={`${u}wall`} from="#fff3df" to="#f3d9b5" />
          <Lg id={`${u}tree`} from="#3f8f5f" to="#1f5c3a" />
        </defs>
        <rect width="200" height="220" fill={`url(#${u}wall)`} />
        <rect y="190" width="200" height="30" fill="#c9905c" />
        <path d="M0 190 H200" stroke="#a8713f" strokeWidth="2" />
        <path d="M0 22 Q25 34 50 22 T100 22 T150 22 T200 22" stroke="#2f6b4f" strokeWidth="5" fill="none" />
        {[12, 38, 62, 88, 112, 138, 162, 188].map((x, i) => (
          <circle key={x} cx={x} cy={i % 2 ? 30 : 26} r="3.5" fill={["#e53935", "#f9d36b", "#42a5f5", "#ab47bc"][i % 4]} />
        ))}
        <g transform="translate(164 0)">
          <polygon points="0,48 -24,94 24,94" fill={`url(#${u}tree)`} />
          <polygon points="0,74 -30,130 30,130" fill={`url(#${u}tree)`} />
          <polygon points="0,104 -36,172 36,172" fill={`url(#${u}tree)`} />
          <rect x="-6" y="172" width="12" height="18" fill="#7a4e2f" />
          <path d="M-20 92 Q0 102 20 90 M-26 128 Q0 140 26 126 M-32 168 Q0 180 34 164" stroke="#f9d36b" strokeWidth="2" fill="none" />
          {[[-10, 84, "#e53935"], [12, 112, "#42a5f5"], [-16, 120, "#f9d36b"], [18, 150, "#e53935"], [-22, 158, "#ab47bc"], [4, 140, "#fff"]].map(([x, y, c]) => (
            <g key={`${x}-${y}`}>
              <circle cx={x} cy={y} r="4.5" fill={c as string} />
              <circle cx={(x as number) - 1.5} cy={(y as number) - 1.5} r="1.3" fill="#fff" opacity=".8" />
            </g>
          ))}
          <polygon points={starPoints(0, 46, 11)} fill="#f9d36b" stroke="#c99a1e" strokeWidth="1" />
        </g>
        <g transform="translate(118 176)">
          <rect width="22" height="16" rx="2" fill="#e53935" />
          <rect x="9" width="4" height="16" fill="#f9d36b" />
          <path d="M11 0 q-7 -8 -9 -2 q2 4 9 2 q7 2 9 -2 q-2 -6 -9 2" fill="#f9d36b" />
        </g>
        <g transform="translate(8 172)">
          <rect width="28" height="20" rx="2" fill="#42a5f5" />
          <rect y="8" width="28" height="4" fill="#fff" />
        </g>
      </g>
    );
  return (
    <g>
      <defs>
        <Lg id={`${u}bg`} from="#eaf2fb" to="#c9d9ec" />
      </defs>
      <rect width="200" height="220" fill={`url(#${u}bg)`} />
      {[[30, 40, 18], [170, 60, 24], [150, 160, 14], [26, 150, 12]].map(([x, y, r]) => (
        <circle key={x} cx={x} cy={y} r={r} fill="#fff" opacity=".35" />
      ))}
      <rect x="12" y="22" width="40" height="52" rx="4" fill="#fff" opacity=".55" />
      <rect x="148" y="22" width="40" height="52" rx="4" fill="#fff" opacity=".55" />
      <path d="M32 22v52M12 48h40M168 22v52M148 48h40" stroke="#c9d9ec" strokeWidth="2" />
    </g>
  );
}

// ---------------------------------------------------------------------------
// Corpo e roupas
// ---------------------------------------------------------------------------
const TORSO = "M28 222 C30 186 50 162 100 158 C150 162 170 186 172 222 Z";
const SLEEVES = "M58 190 C56 202 56 212 58 222 M142 190 C144 202 144 212 142 222";

function Outfit({ slug, u, skin }: { slug?: string; u: string; skin: string }) {
  const neck = (
    <g>
      <path d="M88 128 h24 v30 c0 8 -24 8 -24 0Z" fill={skin} />
      <path d="M88 136 q12 8 24 0 v6 q-12 8 -24 0Z" fill={tone(skin, 0.82)} />
    </g>
  );
  switch (slug) {
    case "blazer-executivo":
      return (
        <g>
          {neck}
          <defs>
            <Lg id={`${u}bz`} from="#2a5384" to="#14304f" />
          </defs>
          <path d={TORSO} fill={`url(#${u}bz)`} />
          <path d="M84 158 L100 192 L116 158 Z" fill="#fff" />
          <path d="M84 158 L96 204 L76 178 L80 162Z M116 158 L104 204 L124 178 L120 162Z" fill="#102742" />
          <path d="M96 166 h8 l3 32 -7 9 -7 -9Z" fill="#c62828" />
          <path d="M96 166 h8 l-1 5 h-6Z" fill="#8e1a12" />
          <path d="M130 184 l10 -3 1 6 -10 2Z" fill="#f9d36b" />
          <path d={SLEEVES} stroke="#102742" strokeWidth="2" fill="none" />
        </g>
      );
    case "sueter-natalino":
      return (
        <g>
          {neck}
          <defs>
            <Lg id={`${u}sw`} from="#e53935" to="#b71c1c" />
          </defs>
          <path d={TORSO} fill={`url(#${u}sw)`} />
          <path d="M80 160 Q100 172 120 160 L122 166 Q100 180 78 166Z" fill="#fdf3e1" />
          <rect x="30" y="186" width="140" height="18" fill="#fdf3e1" />
          <path d="M30 186 h140 M30 204 h140" stroke="#2f6b4f" strokeWidth="3" />
          {[44, 70, 96, 122, 148].map((x) => (
            <g key={x} stroke="#2f6b4f" strokeWidth="1.6" strokeLinecap="round">
              <path d={`M${x} 189 v12 M${x - 6} 195 h12 M${x - 4} 191 l8 8 M${x + 4} 191 l-8 8`} />
            </g>
          ))}
          {[[60, 175], [140, 175], [100, 214], [70, 214], [130, 214]].map(([x, y]) => (
            <circle key={`${x}-${y}`} cx={x} cy={y} r="2.5" fill="#fdf3e1" />
          ))}
          <path d={SLEEVES} stroke="#8e1a12" strokeWidth="2" fill="none" />
        </g>
      );
    case "traje-noel":
      return (
        <g>
          {neck}
          <defs>
            <Lg id={`${u}sn`} from="#e53935" to="#a51616" />
          </defs>
          <path d={TORSO} fill={`url(#${u}sn)`} />
          <rect x="94" y="166" width="12" height="56" fill="#fff" />
          {[96, 104].map((x) => Array.from({ length: 6 }, (_, i) => <circle key={`${x}-${i}`} cx={x} cy={170 + i * 9} r="5" fill="#fff" />))}
          <rect x="30" y="200" width="140" height="11" fill="#222" />
          <rect x="89" y="197" width="22" height="17" rx="3" fill="none" stroke="#f9d36b" strokeWidth="3.5" />
          {[[68, 160], [76, 163], [84, 164], [116, 164], [124, 163], [132, 160]].map(([x, y]) => (
            <circle key={x} cx={x} cy={y} r="6" fill="#fff" />
          ))}
          <path d={SLEEVES} stroke="#8e1a12" strokeWidth="2" fill="none" />
        </g>
      );
    case "colete-elfo":
      return (
        <g>
          {neck}
          <defs>
            <Lg id={`${u}ev`} from="#43a047" to="#1b5e20" />
          </defs>
          <path d={TORSO} fill="#e53935" />
          <path d="M56 170 C68 162 84 160 88 160 L100 214 L112 160 C116 160 132 162 144 170 L150 222 H50Z" fill={`url(#${u}ev)`} />
          <path d="M76 160 l8 12 6 -10 5 12 5 -12 5 12 5 -12 6 10 8 -12" fill="#fff" stroke="#fff" strokeWidth="2" strokeLinejoin="round" />
          {[184, 198, 212].map((y) => (
            <circle key={y} cx="100" cy={y} r="3.5" fill="#f9d36b" stroke="#c99a1e" />
          ))}
          <rect x="50" y="204" width="100" height="7" fill="#5d4037" />
        </g>
      );
    default: // camisa-social
      return (
        <g>
          {neck}
          <defs>
            <Lg id={`${u}sh`} from="#f4f9ff" to="#cfdef0" />
          </defs>
          <path d={TORSO} fill={`url(#${u}sh)`} />
          <path d="M84 158 L100 176 L94 184 L78 168Z M116 158 L100 176 L106 184 L122 168Z" fill="#fff" stroke="#b8c9de" />
          <path d="M100 178 V222" stroke="#b8c9de" strokeWidth="1.5" />
          {[190, 202, 214].map((y) => (
            <circle key={y} cx="100" cy={y} r="1.8" fill="#8fa3bb" />
          ))}
          <path d="M120 190 h14 v12 h-14Z" fill="none" stroke="#b8c9de" />
          <path d={SLEEVES} stroke="#b8c9de" strokeWidth="2" fill="none" />
        </g>
      );
  }
}

// ---------------------------------------------------------------------------
// Cabeça (estilo "chibi": cabeça grande, olhos grandes com brilho)
// ---------------------------------------------------------------------------
const FACE = "M54 86 C54 46 146 46 146 86 C146 120 128 140 100 140 C72 140 54 120 54 86 Z";

function Head({ look, u }: { look: AvatarLook; u: string }) {
  const skin = SKINS[look.skin] ?? SKINS.media;
  const woman = look.base === "mulher";
  const hair = woman ? "#6b3a22" : "#4a2c1d";
  const hairHi = tone(hair, 1.35);
  return (
    <g>
      <defs>
        <radialGradient id={`${u}face`} cx=".45" cy=".4" r=".7">
          <stop offset="0" stopColor={tone(skin, 1.08)} />
          <stop offset="1" stopColor={tone(skin, 0.9)} />
        </radialGradient>
        <radialGradient id={`${u}iris`} cx=".4" cy=".35" r=".7">
          <stop offset="0" stopColor="#a0673f" />
          <stop offset="1" stopColor="#3b2014" />
        </radialGradient>
        <Lg id={`${u}hair`} from={hairHi} to={hair} />
      </defs>

      {/* cabelo de trás */}
      {woman && <path d="M44 92 C34 30 166 30 156 92 C160 128 166 162 152 190 C140 178 134 156 138 132 L62 132 C66 156 60 178 48 190 C34 162 40 128 44 92Z" fill={`url(#${u}hair)`} />}

      {/* orelhas e rosto */}
      <ellipse cx="55" cy="94" rx="8" ry="11" fill={tone(skin, 0.92)} />
      <ellipse cx="145" cy="94" rx="8" ry="11" fill={tone(skin, 0.92)} />
      <path d={FACE} fill={`url(#${u}face)`} />

      {/* bochechas */}
      <ellipse cx="72" cy="114" rx="9" ry="5.5" fill="#ff8a8a" opacity=".35" />
      <ellipse cx="128" cy="114" rx="9" ry="5.5" fill="#ff8a8a" opacity=".35" />

      {/* olhos */}
      {[82, 118].map((x) => (
        <g key={x}>
          <ellipse cx={x} cy="98" rx="9.5" ry="11" fill="#fff" />
          <circle cx={x} cy="100" r="7.5" fill={`url(#${u}iris)`} />
          <circle cx={x} cy="100" r="3.6" fill="#1b0f0a" />
          <circle cx={x + 2.6} cy="96" r="2.6" fill="#fff" />
          <circle cx={x - 2.4} cy="103.5" r="1.2" fill="#fff" opacity=".9" />
          <path d={`M${x - 10} 94 Q${x} 84 ${x + 10} 94`} stroke="#2a1a12" strokeWidth={woman ? 2.6 : 2} fill="none" strokeLinecap="round" />
          {woman && <path d={x < 100 ? `M${x - 10} 94 l-4 -3` : `M${x + 10} 94 l4 -3`} stroke="#2a1a12" strokeWidth="2" strokeLinecap="round" />}
        </g>
      ))}

      {/* sobrancelhas */}
      <path d="M72 80 Q81 75 90 79 M110 79 Q119 75 128 80" stroke={hair} strokeWidth={woman ? 2.4 : 3.4} fill="none" strokeLinecap="round" />

      {/* nariz e boca */}
      <path d="M98 108 Q101 112 104 109" stroke={tone(skin, 0.7)} strokeWidth="2" fill="none" strokeLinecap="round" />
      <path d="M89 118 Q100 130 111 118 Q100 122 89 118Z" fill="#8e2f2f" />
      <path d="M93 121 Q100 127 107 121 Q100 124 93 121Z" fill="#ff7b7b" />
      {woman && <path d="M89 118 Q100 122 111 118" stroke="#c2185b" strokeWidth="1.5" fill="none" opacity=".5" />}

      {/* cabelo da frente */}
      {woman ? (
        <g>
          <path d="M50 92 C46 40 92 26 122 34 C150 42 158 70 152 96 C146 78 132 64 112 62 C104 72 84 80 62 78 C56 82 52 86 50 92Z" fill={`url(#${u}hair)`} />
          <path d="M70 48 Q96 36 128 46" stroke="#fff" strokeOpacity=".25" strokeWidth="4" fill="none" strokeLinecap="round" />
          <circle cx="146" cy="74" r="6" fill="#e53935" />
          <circle cx="144" cy="72" r="1.8" fill="#fff" opacity=".7" />
        </g>
      ) : (
        <g>
          <path d="M52 94 C44 40 92 22 122 30 C152 38 160 66 148 96 C146 82 140 72 132 66 C120 76 94 76 72 68 C62 74 56 82 52 94Z" fill={`url(#${u}hair)`} />
          <path d="M72 68 C88 48 120 42 140 60 C120 54 98 58 72 68Z" fill={hairHi} opacity=".45" />
          <path d="M80 44 Q104 32 132 44" stroke="#fff" strokeOpacity=".22" strokeWidth="4" fill="none" strokeLinecap="round" />
        </g>
      )}
    </g>
  );
}

// ---------------------------------------------------------------------------
// Acessórios e itens de cabeça
// ---------------------------------------------------------------------------
function Holly({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M0 0 C-6 -6 -14 -4 -18 -10 C-12 -10 -10 -16 -4 -14 C-6 -8 -2 -4 0 0Z" fill="#2e7d32" />
      <path d="M0 0 C6 -6 14 -4 18 -10 C12 -10 10 -16 4 -14 C6 -8 2 -4 0 0Z" fill="#388e3c" />
      <circle cx="-3" cy="-1" r="3.2" fill="#d32f2f" />
      <circle cx="3" cy="-1" r="3.2" fill="#e53935" />
      <circle cx="0" cy="-5" r="3.2" fill="#c62828" />
    </g>
  );
}

function Accessory({ slug, u }: { slug?: string; u: string }) {
  if (slug === "cachecol-listrado")
    return (
      <g>
        <defs>
          <pattern id={`${u}st`} width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(90)">
            <rect width="10" height="10" fill="#d32f2f" />
            <rect width="4" height="10" fill="#fff" />
          </pattern>
        </defs>
        <path d="M72 148 Q100 166 128 148 L132 160 Q100 180 68 160Z" fill={`url(#${u}st)`} />
        <path d="M108 164 l14 0 l4 40 l-16 0Z" fill={`url(#${u}st)`} />
        <path d="M110 204 v6 M114 204 v6 M118 204 v6 M122 204 v6" stroke="#d32f2f" strokeWidth="2" />
      </g>
    );
  if (slug === "oculos-estrela")
    return (
      <g strokeLinejoin="round">
        <polygon points={starPoints(82, 99, 17, 0.5)} fill="#f9d36b" fillOpacity=".25" stroke="#e0a800" strokeWidth="3" />
        <polygon points={starPoints(118, 99, 17, 0.5)} fill="#f9d36b" fillOpacity=".25" stroke="#e0a800" strokeWidth="3" />
        <path d="M94 96 Q100 92 106 96" stroke="#e0a800" strokeWidth="3" fill="none" />
        <circle cx="76" cy="92" r="2" fill="#fff" opacity=".8" />
        <circle cx="112" cy="92" r="2" fill="#fff" opacity=".8" />
      </g>
    );
  if (slug === "gravata-azevinho")
    return (
      <g>
        <path d="M100 168 L80 156 Q76 168 80 180Z M100 168 L120 156 Q124 168 120 180Z" fill="#2e7d32" stroke="#1b5e20" strokeWidth="1.5" />
        <Holly x={100} y={172} s={0.7} />
      </g>
    );
  return null;
}

function Hat({ slug, u }: { slug?: string; u: string }) {
  if (slug === "gorro-noel")
    return (
      <g>
        <defs>
          <Lg id={`${u}gn`} from="#ef5350" to="#b71c1c" />
        </defs>
        <path d="M52 76 C52 30 118 14 150 40 C164 52 172 76 176 100 L162 102 C158 80 148 64 136 58 C120 50 72 54 52 76Z" fill={`url(#${u}gn)`} />
        {Array.from({ length: 10 }, (_, i) => (
          <circle key={i} cx={50 + i * 10.6} cy={74 - Math.sin((i / 9) * Math.PI) * 4} r="9" fill="#fff" />
        ))}
        <path d="M50 74 Q100 62 150 74" stroke="#e8eef5" strokeWidth="3" fill="none" />
        <circle cx="170" cy="104" r="11" fill="#fff" />
        <circle cx="166" cy="100" r="4" fill="#fff" stroke="#e8eef5" />
      </g>
    );
  if (slug === "tiara-rena")
    return (
      <g>
        <defs>
          <Lg id={`${u}an`} from="#a1887f" to="#6d4c41" />
        </defs>
        <g stroke={`url(#${u}an)`} strokeWidth="7" strokeLinecap="round" fill="none">
          <path d="M74 58 C66 40 64 28 70 12 M68 34 C60 30 52 30 46 22 M68 24 C74 20 80 18 84 10" />
          <path d="M126 58 C134 40 136 28 130 12 M132 34 C140 30 148 30 154 22 M132 24 C126 20 120 18 116 10" />
        </g>
        <path d="M62 64 Q100 40 138 64" stroke="#4e342e" strokeWidth="5" fill="none" strokeLinecap="round" />
        <ellipse cx="62" cy="62" rx="10" ry="6" fill="#8d6e63" transform="rotate(-30 62 62)" />
        <ellipse cx="138" cy="62" rx="10" ry="6" fill="#8d6e63" transform="rotate(30 138 62)" />
        <Holly x={100} y={52} s={0.8} />
      </g>
    );
  if (slug === "gorro-elfo")
    return (
      <g>
        <defs>
          <Lg id={`${u}ge`} from="#66bb6a" to="#1b5e20" x2={1} y2={1} />
        </defs>
        <path d="M54 78 C60 44 92 18 138 4 C150 2 158 10 152 18 C132 34 140 56 146 78Z" fill={`url(#${u}ge)`} />
        <path d="M50 70 L58 82 L66 70 L74 82 L82 70 L90 82 L98 70 L106 82 L114 70 L122 82 L130 70 L138 82 L146 70 L152 82 L150 64 Q100 52 50 64Z" fill="#d32f2f" />
        <circle cx="152" cy="18" r="9" fill="#f9d36b" stroke="#c99a1e" strokeWidth="1.5" />
        <path d="M148 20 h8" stroke="#8d6e00" strokeWidth="2" />
        <circle cx="149" cy="15" r="2.4" fill="#fff" opacity=".8" />
      </g>
    );
  if (slug === "coroa-estrela")
    return (
      <g>
        <defs>
          <Lg id={`${u}cr`} from="#ffe082" to="#e0a800" />
        </defs>
        <path d="M64 72 L60 40 L80 56 L92 30 L100 50 L108 30 L120 56 L140 40 L136 72 Q100 64 64 72Z" fill={`url(#${u}cr)`} stroke="#b8860b" strokeWidth="2" strokeLinejoin="round" />
        <path d="M64 72 Q100 64 136 72 L136 78 Q100 70 64 78Z" fill="#c99a1e" />
        {[[80, 66, "#e53935"], [100, 62, "#42a5f5"], [120, 66, "#43a047"]].map(([x, y, c]) => (
          <g key={x}>
            <circle cx={x} cy={y} r="4.5" fill={c as string} />
            <circle cx={(x as number) - 1.4} cy={(y as number) - 1.4} r="1.4" fill="#fff" opacity=".8" />
          </g>
        ))}
        <polygon points={starPoints(100, 22, 11)} fill="#fff6c8" stroke="#e0a800" strokeWidth="1.5" />
      </g>
    );
  return null;
}

/** Avatar em SVG (homem ou mulher, 4 tons de pele) com cenário, roupa, acessório e item de cabeça. */
export function Avatar({ look, className, title }: { look: AvatarLook; className?: string; title?: string }) {
  const u = `a${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  const eq = look.equipped;
  const skin = SKINS[look.skin] ?? SKINS.media;
  return (
    <svg viewBox="0 0 200 220" className={cn("block", className)} role="img" aria-label={title ?? "Seu avatar"}>
      <defs>
        <clipPath id={`${u}clip`}>
          <rect width="200" height="220" rx="28" />
        </clipPath>
      </defs>
      <g clipPath={`url(#${u}clip)`}>
        <Background slug={eq.fundo} u={u} />
        <Outfit slug={eq.roupa} u={u} skin={skin} />
        <Head look={look} u={u} />
        <Accessory slug={eq.acessorio} u={u} />
        <Hat slug={eq.cabeca} u={u} />
      </g>
    </svg>
  );
}
