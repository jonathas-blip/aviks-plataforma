"use client";

import { useEffect, useRef, useState } from "react";
import { Avatar } from "@/components/avatar";
import { cn } from "@/lib/cn";
import type { AvatarLook } from "@/lib/gamificacao/catalogo";
import type { CatchBoard } from "@/lib/data/pet";
import { CATCH_LIVES, CATCH_MAX, PLAY_ENERGY } from "@/lib/gamificacao/pet";

const FRUITS = ["🍎", "🍌", "🍓", "🍇", "🍊", "🍉", "🍒", "🍍"];
type Drop = { id: number; x: number; y: number; speed: number; emoji: string; rock: boolean };

/** Cestinha de vime que o Vicks segura com as duas mãos. */
function Basket() {
  return (
    <svg viewBox="0 0 80 46" className="w-full drop-shadow" aria-hidden>
      <path d="M10 14 Q40 -10 70 14" fill="none" stroke="#7a4a21" strokeWidth="5" strokeLinecap="round" />
      <path d="M4 14 H76 L68 42 Q40 48 12 42Z" fill="#c98a4b" stroke="#6b3d17" strokeWidth="3" strokeLinejoin="round" />
      <path d="M8 22 H72 M10 31 H70" stroke="#8d5524" strokeWidth="2.5" />
      {[18, 30, 42, 54, 66].map((x) => (
        <path key={x} d={`M${x} 15 L${x - 2} 42`} stroke="#8d5524" strokeWidth="2" />
      ))}
      <rect x="2" y="10" width="76" height="7" rx="3.5" fill="#a8692f" stroke="#6b3d17" strokeWidth="2.5" />
      {/* mãozinhas segurando a borda */}
      <circle cx="6" cy="16" r="6" fill="currentColor" stroke="#1d2b44" strokeWidth="2" />
      <circle cx="74" cy="16" r="6" fill="currentColor" stroke="#1d2b44" strokeWidth="2" />
    </svg>
  );
}

const fmt = (s: number) => (s >= 60 ? `${Math.floor(s / 60)}min${String(s % 60).padStart(2, "0")}s` : `${s}s`);

/**
 * Chuva de frutas: arraste o dedo (ou use as setas) para o Vicks pegar as frutas na cestinha.
 * Cada pedra tira uma vida; na 3ª acaba. Vale o tempo que aguentou: recorde pessoal e ranking entre amigos.
 */
export function CatchGame({
  look,
  bodyColor,
  board,
  disabled,
  reason,
  onFinish,
}: {
  look: AvatarLook;
  bodyColor: string;
  board: CatchBoard;
  disabled: boolean;
  reason: string | null;
  onFinish: (score: number, seconds: number) => void;
}) {
  const [playing, setPlaying] = useState(false);
  const [drops, setDrops] = useState<Drop[]>([]);
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(CATCH_LIVES);
  const [time, setTime] = useState(0);
  const [x, setX] = useState(0.5);
  const [flash, setFlash] = useState<"yum" | "ouch" | null>(null);
  const [last, setLast] = useState<{ score: number; seconds: number } | null>(null);
  const [best, setBest] = useState(board.mine?.seconds ?? 0);
  const st = useRef({ x: 0.5, drops: [] as Drop[], score: 0, lives: CATCH_LIVES, id: 0, spawn: 0, t0: 0, prev: 0 });
  const area = useRef<HTMLDivElement>(null);
  const done = useRef(onFinish);
  useEffect(() => {
    done.current = onFinish;
  });

  useEffect(() => {
    if (!playing) return;
    const s = st.current;
    let raf = 0;
    let flashTimer: ReturnType<typeof setTimeout> | undefined;
    const hit = (kind: "yum" | "ouch") => {
      setFlash(kind);
      clearTimeout(flashTimer);
      flashTimer = setTimeout(() => setFlash(null), 380);
    };
    const loop = (t: number) => {
      if (!s.t0) s.t0 = s.prev = t;
      const dt = Math.min(0.05, (t - s.prev) / 1000);
      s.prev = t;
      const elapsed = (t - s.t0) / 1000;
      // Fica mais rápido, com mais coisas e mais pedras caindo com o tempo.
      s.spawn -= dt;
      if (s.spawn <= 0) {
        const rock = Math.random() < Math.min(0.45, 0.2 + elapsed / 200);
        s.drops.push({ id: s.id++, x: 0.08 + Math.random() * 0.84, y: -10, speed: 34 + Math.random() * 16 + elapsed * 1.2, emoji: rock ? "🪨" : FRUITS[Math.floor(Math.random() * FRUITS.length)], rock });
        s.spawn = Math.max(0.28, 0.8 - elapsed / 70);
      }
      const keep: Drop[] = [];
      for (const d of s.drops) {
        d.y += d.speed * dt;
        // Pega na altura da cestinha (na frente da barriga do Vicks).
        if (d.y >= 72 && d.y <= 82 && Math.abs(d.x - s.x) < 0.12) {
          if (d.rock) {
            s.lives -= 1;
            hit("ouch");
          } else {
            s.score += 1;
            hit("yum");
          }
          continue;
        }
        if (d.y < 100) keep.push(d);
      }
      s.drops = keep;
      setDrops([...keep]);
      setScore(s.score);
      setLives(s.lives);
      setTime(Math.floor(elapsed));
      if (s.lives <= 0) {
        const seconds = Math.floor(elapsed);
        setPlaying(false);
        setLast({ score: s.score, seconds });
        setBest((b) => Math.max(b, seconds));
        done.current(Math.min(CATCH_MAX, s.score), seconds);
        return;
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(flashTimer);
    };
  }, [playing]);

  const move = (nx: number) => {
    const v = Math.max(0.08, Math.min(0.92, nx));
    st.current.x = v;
    setX(v);
  };
  const follow = (e: React.PointerEvent) => {
    if (!playing || !area.current) return;
    const r = area.current.getBoundingClientRect();
    move((e.clientX - r.left) / r.width);
  };
  const begin = () => {
    st.current = { x: 0.5, drops: [], score: 0, lives: CATCH_LIVES, id: 0, spawn: 0.4, t0: 0, prev: 0 };
    setX(0.5);
    setScore(0);
    setLives(CATCH_LIVES);
    setTime(0);
    setDrops([]);
    setPlaying(true);
  };
  const newRecord = last !== null && last.seconds > 0 && last.seconds >= best && last.seconds > (board.mine?.seconds ?? 0);

  return (
    <section className="rounded-3xl bg-gradient-to-b from-[#ffb3d1] via-[#ffd9a8] to-[#bfe8a6] p-4 shadow-lg">
      <div className="flex items-center justify-between gap-2 text-sm font-bold text-navy-900">
        <span>
          {"❤️".repeat(Math.max(0, lives))}
          <span className="opacity-30">{"🤍".repeat(CATCH_LIVES - Math.max(0, lives))}</span>
        </span>
        <span>
          🍓 {score} · ⏱ {fmt(time)}
        </span>
        <span className="rounded-full bg-white/70 px-2 py-0.5 text-xs">🏆 {fmt(best)}</span>
      </div>

      <div
        ref={area}
        onPointerMove={follow}
        onPointerDown={follow}
        className="relative mx-auto mt-3 h-72 max-w-sm touch-none overflow-hidden rounded-2xl bg-gradient-to-b from-[#8fd3ff] to-[#e6f7ff] select-none"
      >
        <span aria-hidden className="absolute top-3 left-4 text-3xl opacity-80">☁️</span>
        <span aria-hidden className="absolute top-8 right-6 text-2xl opacity-70">☁️</span>
        {drops.map((d) => (
          <span key={d.id} aria-hidden className="absolute text-3xl leading-none" style={{ left: `calc(${d.x * 100}% - 1rem)`, top: `${d.y}%` }}>
            {d.emoji}
          </span>
        ))}
        <div className="absolute bottom-0 h-6 w-full bg-[#6cc24a]" />
        <div className={cn("absolute bottom-1 h-28 w-24 transition-[left] duration-75", flash === "ouch" && "vicks-shiver")} style={{ left: `calc(${x * 100}% - 3rem)` }}>
          <Avatar look={{ ...look, equipped: { ...look.equipped, fundo: undefined, equipamento: undefined } }} expression={flash === "ouch" ? "triste" : flash === "yum" ? "feliz" : "normal"} bare className="size-full" title="Vicks" />
          {/* cestinha segurada na frente da barriga */}
          <div className="absolute top-[53%] left-1/2 w-[78%] -translate-x-1/2" style={{ color: bodyColor }}>
            <Basket />
          </div>
        </div>
        {flash && (
          <span className={cn("absolute inset-x-0 top-1/3 text-center font-display text-2xl font-black drop-shadow", flash === "yum" ? "text-[#e0457b]" : "text-navy-800")}>
            {flash === "yum" ? "Nham!" : "Ai! −1 ❤️"}
          </span>
        )}
        {!playing && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-1 bg-white/60 px-6 text-center text-navy-900">
            {last !== null && (
              <>
                {newRecord && <p className="text-sm font-black text-[#e0457b] uppercase">🏆 Novo recorde!</p>}
                <p className="font-display text-2xl font-black">
                  {fmt(last.seconds)} · {last.score} frutas
                </p>
              </>
            )}
            <p className="text-sm font-semibold">Arraste o dedo para pegar as frutas na cestinha. Cada pedra 🪨 tira uma vida: na 3ª acaba. Quanto mais tempo, melhor!</p>
          </div>
        )}
      </div>

      {playing ? (
        <div className="mt-3 grid grid-cols-2 gap-2">
          <button type="button" onClick={() => move(st.current.x - 0.15)} className="min-h-12 rounded-xl bg-white text-lg font-bold text-navy-800 shadow">
            ⬅️
          </button>
          <button type="button" onClick={() => move(st.current.x + 0.15)} className="min-h-12 rounded-xl bg-white text-lg font-bold text-navy-800 shadow">
            ➡️
          </button>
        </div>
      ) : (
        <>
          <button
            type="button"
            disabled={disabled}
            onClick={begin}
            className="mt-3 flex min-h-12 w-full items-center justify-center rounded-xl bg-navy-800 text-sm font-bold text-white shadow disabled:opacity-60"
          >
            {last !== null ? "Jogar de novo" : "Começar"} · gasta {PLAY_ENERGY}% de energia
          </button>
          <p className="mt-2 text-center text-xs text-navy-900/80">{reason ?? "Cada fruta deixa o Vicks mais feliz e ainda mata um pouquinho a fome. A 1ª brincadeira do dia vale 2 Vicoins."}</p>
          <Ranking board={board} />
        </>
      )}
    </section>
  );
}

/** Ranking dos maiores tempos entre todos os tutores (primeiro nome). */
function Ranking({ board }: { board: CatchBoard }) {
  const medal = ["🥇", "🥈", "🥉"];
  return (
    <div className="mt-3 rounded-2xl bg-white/75 p-3">
      <p className="text-center text-sm font-black text-navy-900">🏆 Ranking da chuva de frutas</p>
      {board.ranking.length === 0 ? (
        <p className="mt-1 text-center text-xs text-navy-900/80">Ninguém jogou ainda. Seja o primeiro do ranking!</p>
      ) : (
        <ol className="mt-2 space-y-1">
          {board.ranking.map((r) => (
            <li key={r.pos} className={cn("flex items-center gap-2 rounded-lg px-2 py-1 text-sm", r.is_me ? "bg-gold-100 font-bold" : "")}>
              <span className="w-6 text-center">{medal[r.pos - 1] ?? `${r.pos}º`}</span>
              <span className="min-w-0 flex-1 truncate text-navy-900">
                {r.nome}
                {r.is_me && " (você)"}
              </span>
              <span className="text-xs text-navy-900/70">{r.best_fruits} 🍓</span>
              <span className="w-16 text-right font-bold text-navy-900">⏱ {fmt(r.best_seconds)}</span>
            </li>
          ))}
        </ol>
      )}
      <p className="mt-2 text-center text-[11px] text-navy-900/70">Chame os amigos para o Aviks e desafie o seu recorde!</p>
    </div>
  );
}
