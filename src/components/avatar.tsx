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

const HAIR = "#3b2a20";
const starPoints = (cx: number, cy: number, r: number) =>
  Array.from({ length: 10 }, (_, i) => {
    const a = (Math.PI / 5) * i - Math.PI / 2;
    const rr = i % 2 ? r * 0.45 : r;
    return `${(cx + rr * Math.cos(a)).toFixed(1)},${(cy + rr * Math.sin(a)).toFixed(1)}`;
  }).join(" ");

function Background({ slug, uid }: { slug?: string; uid: string }) {
  if (slug === "fundo-neve")
    return (
      <g>
        <rect width="200" height="220" fill="#10243a" />
        <circle cx="160" cy="40" r="14" fill="#f4ecd2" />
        <circle cx="166" cy="36" r="12" fill="#10243a" />
        {[[20, 30], [50, 70], [30, 140], [70, 20], [120, 30], [180, 90], [170, 150], [15, 190], [185, 200], [140, 60], [95, 15], [40, 100]].map(([x, y]) => (
          <circle key={`${x}-${y}`} cx={x} cy={y} r="2.4" fill="#fff" opacity=".85" />
        ))}
        <path d="M0 200 Q50 186 100 198 T200 194 V220 H0Z" fill="#eef3f8" />
      </g>
    );
  if (slug === "fundo-arvore")
    return (
      <g>
        <rect width="200" height="220" fill="#fbf1de" />
        <g transform="translate(170 0)">
          <polygon points="0,40 -26,90 26,90" fill="#2f6b4f" />
          <polygon points="0,70 -32,130 32,130" fill="#2f6b4f" />
          <polygon points="0,105 -38,175 38,175" fill="#2f6b4f" />
          <rect x="-6" y="175" width="12" height="16" fill="#7a4e2f" />
          <polygon points={starPoints(0, 38, 11)} fill="#f2c94c" stroke="#b8860b" />
          {[[-12, 85, "#b42318"], [10, 115, "#f2c94c"], [-18, 150, "#2f6aa8"], [16, 160, "#b42318"], [-4, 128, "#fff"]].map(([x, y, c]) => (
            <circle key={`${x}-${y}`} cx={x} cy={y} r="4" fill={c as string} />
          ))}
        </g>
        <rect x="14" y="178" width="26" height="22" rx="2" fill="#b42318" />
        <rect x="25" y="178" width="4" height="22" fill="#f2c94c" />
      </g>
    );
  return (
    <g>
      <defs>
        <linearGradient id={`${uid}-bg`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#e7eef6" />
          <stop offset="1" stopColor="#cddae8" />
        </linearGradient>
      </defs>
      <rect width="200" height="220" fill={`url(#${uid}-bg)`} />
      <rect x="16" y="24" width="44" height="56" rx="3" fill="#fff" opacity=".7" />
      <rect x="140" y="24" width="44" height="56" rx="3" fill="#fff" opacity=".7" />
      <path d="M38 24v56M16 52h44M162 24v56M140 52h44" stroke="#cddae8" strokeWidth="2" />
    </g>
  );
}

const TORSO = "M36 220 C36 176 64 160 100 160 C136 160 164 176 164 220 Z";

function Outfit({ slug }: { slug?: string }) {
  switch (slug) {
    case "blazer-executivo":
      return (
        <g>
          <path d={TORSO} fill="#1d3f63" />
          <path d="M84 160 L100 196 L116 160 Z" fill="#f4f6f8" />
          <path d="M84 160 L94 200 L78 176 Z M116 160 L106 200 L122 176 Z" fill="#163250" />
          <path d="M97 170 L103 170 L106 200 L100 208 L94 200 Z" fill="#b42318" />
        </g>
      );
    case "sueter-natalino":
      return (
        <g>
          <path d={TORSO} fill="#b42318" />
          <path d="M44 188 H156" stroke="#fff" strokeWidth="10" />
          <path d="M44 188 l8-5 8 5 8-5 8 5 8-5 8 5 8-5 8 5 8-5 8 5 8-5 8 5 8-5" stroke="#2f6b4f" strokeWidth="2.5" fill="none" />
          {[[66, 206], [100, 210], [134, 206], [82, 174], [118, 174]].map(([x, y]) => (
            <circle key={`${x}-${y}`} cx={x} cy={y} r="3" fill="#fff" />
          ))}
          <path d="M84 162 Q100 172 116 162" stroke="#8e1a12" strokeWidth="6" fill="none" />
        </g>
      );
    case "traje-noel":
      return (
        <g>
          <path d={TORSO} fill="#c62828" />
          <rect x="96" y="166" width="8" height="54" fill="#fff" />
          <rect x="38" y="200" width="124" height="10" fill="#222" />
          <rect x="92" y="198" width="16" height="14" rx="2" fill="none" stroke="#f2c94c" strokeWidth="3" />
          <path d="M70 164 Q100 180 130 164 Q132 172 126 176 Q100 188 74 176 Q68 172 70 164Z" fill="#fff" />
        </g>
      );
    case "colete-elfo":
      return (
        <g>
          <path d={TORSO} fill="#c62828" />
          <path d="M62 168 C70 162 84 160 88 160 L100 210 L112 160 C116 160 130 162 138 168 L144 220 H56 Z" fill="#2f6b4f" />
          {[178, 194, 210].map((y) => (
            <circle key={y} cx="100" cy={y} r="3.5" fill="#f2c94c" />
          ))}
        </g>
      );
    default: // camisa-social
      return (
        <g>
          <path d={TORSO} fill="#f4f6f8" />
          <path d="M86 160 L100 178 L114 160 L120 170 L100 186 L80 170 Z" fill="#dde3ea" />
          <path d="M100 186 V220" stroke="#cfd6de" strokeWidth="2" />
          {[196, 208].map((y) => (
            <circle key={y} cx="100" cy={y} r="2" fill="#9aa5b1" />
          ))}
        </g>
      );
  }
}

function Head({ look }: { look: AvatarLook }) {
  const skin = SKINS[look.skin] ?? SKINS.media;
  const woman = look.base === "mulher";
  return (
    <g>
      {woman && <path d="M56 104 C50 56 150 56 144 104 L150 176 C130 186 70 186 50 176 Z" fill={HAIR} />}
      <rect x="88" y="134" width="24" height="30" rx="8" fill={skin} />
      <circle cx="60" cy="108" r="7" fill={skin} />
      <circle cx="140" cy="108" r="7" fill={skin} />
      <ellipse cx="100" cy="104" rx="40" ry="42" fill={skin} />
      <circle cx="86" cy="106" r="4.2" fill="#2a2118" />
      <circle cx="114" cy="106" r="4.2" fill="#2a2118" />
      <circle cx="87.4" cy="104.6" r="1.3" fill="#fff" />
      <circle cx="115.4" cy="104.6" r="1.3" fill="#fff" />
      <circle cx="78" cy="119" r="5" fill="#e88" opacity=".35" />
      <circle cx="122" cy="119" r="5" fill="#e88" opacity=".35" />
      <path d="M88 122 Q100 133 112 122" stroke="#7a3b2e" strokeWidth="3" fill="none" strokeLinecap="round" />
      {woman ? (
        <>
          <path d="M58 104 C50 38 150 38 142 104 C130 82 112 78 94 80 C78 82 64 90 58 104 Z" fill={HAIR} />
          <path d="M80 117 l-3 1 M120 117 l3 1" stroke="#2a2118" strokeWidth="1.5" />
          <path d="M80 98 q6 -4 12 0 M108 98 q6 -4 12 0" stroke="#2a2118" strokeWidth="2" fill="none" strokeLinecap="round" />
        </>
      ) : (
        <>
          <path d="M58 104 C50 38 150 38 142 104 C138 88 126 80 100 82 C74 80 62 88 58 104 Z" fill={HAIR} />
          <path d="M80 96 h12 M108 96 h12" stroke={HAIR} strokeWidth="3" strokeLinecap="round" />
        </>
      )}
    </g>
  );
}

function Accessory({ slug }: { slug?: string }) {
  if (slug === "cachecol-listrado")
    return (
      <g>
        <rect x="76" y="148" width="48" height="16" rx="8" fill="#c62828" />
        <rect x="106" y="156" width="14" height="38" rx="4" fill="#c62828" />
        {[84, 96, 108].map((x) => (
          <rect key={x} x={x} y="148" width="5" height="16" fill="#fff" />
        ))}
        {[166, 180].map((y) => (
          <rect key={y} x="106" y={y} width="14" height="5" fill="#fff" />
        ))}
      </g>
    );
  if (slug === "oculos-estrela")
    return (
      <g fill="#f2c94c" fillOpacity=".35" stroke="#b8860b" strokeWidth="2.2" strokeLinejoin="round">
        <polygon points={starPoints(85, 106, 14)} />
        <polygon points={starPoints(115, 106, 14)} />
        <path d="M95 104 Q100 100 105 104" fill="none" />
      </g>
    );
  if (slug === "gravata-azevinho")
    return (
      <g>
        <path d="M100 170 L84 160 L84 180 Z M100 170 L116 160 L116 180 Z" fill="#2f6b4f" />
        <circle cx="100" cy="170" r="5" fill="#c62828" />
        <circle cx="94" cy="166" r="2.5" fill="#c62828" />
        <circle cx="106" cy="166" r="2.5" fill="#c62828" />
      </g>
    );
  return null;
}

function Hat({ slug }: { slug?: string }) {
  if (slug === "gorro-noel")
    return (
      <g>
        <path d="M60 84 C64 46 124 34 150 58 L172 96 L160 100 L142 72 C126 62 82 62 60 84 Z" fill="#c62828" />
        <rect x="54" y="76" width="92" height="18" rx="9" fill="#fff" />
        <circle cx="168" cy="100" r="10" fill="#fff" />
      </g>
    );
  if (slug === "tiara-rena")
    return (
      <g stroke="#7a4e2f" strokeWidth="5" strokeLinecap="round" fill="none">
        <path d="M66 82 Q100 58 134 82" stroke="#5a3a22" strokeWidth="4" />
        <path d="M76 72 L64 34 M68 48 L52 42 M66 40 L74 26" />
        <path d="M124 72 L136 34 M132 48 L148 42 M134 40 L126 26" />
      </g>
    );
  if (slug === "gorro-elfo")
    return (
      <g>
        <path d="M60 86 C70 50 96 20 130 8 C118 34 132 60 140 86 Z" fill="#2f6b4f" />
        <rect x="56" y="78" width="88" height="16" rx="8" fill="#c62828" />
        <circle cx="130" cy="10" r="7" fill="#f2c94c" stroke="#b8860b" strokeWidth="1.5" />
      </g>
    );
  if (slug === "coroa-estrela")
    return (
      <g>
        <path d="M68 80 L66 50 L82 64 L92 42 L100 60 L108 42 L118 64 L134 50 L132 80 Z" fill="#f2c94c" stroke="#b8860b" strokeWidth="2" strokeLinejoin="round" />
        <polygon points={starPoints(100, 34, 9)} fill="#fff6c8" stroke="#b8860b" strokeWidth="1.5" />
        <circle cx="84" cy="72" r="3" fill="#c62828" />
        <circle cx="116" cy="72" r="3" fill="#2f6aa8" />
      </g>
    );
  return null;
}

/** Avatar simples em SVG (homem ou mulher) com cenário, roupa, acessório e item de cabeça. */
export function Avatar({ look, className, title }: { look: AvatarLook; className?: string; title?: string }) {
  const uid = useId().replace(/:/g, "");
  const eq = look.equipped;
  return (
    <svg viewBox="0 0 200 220" className={cn("block", className)} role="img" aria-label={title ?? "Seu avatar"}>
      <defs>
        <clipPath id={`${uid}-clip`}>
          <rect width="200" height="220" rx="28" />
        </clipPath>
      </defs>
      <g clipPath={`url(#${uid}-clip)`}>
        <Background slug={eq.fundo} uid={uid} />
        <Outfit slug={eq.roupa} />
        <Head look={look} />
        <Accessory slug={eq.acessorio} />
        <Hat slug={eq.cabeca} />
      </g>
    </svg>
  );
}
