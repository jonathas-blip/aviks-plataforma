"use client";

import { useEffect, useRef, useState } from "react";
import { Avatar } from "@/components/avatar";
import { cn } from "@/lib/cn";
import type { AvatarLook } from "@/lib/gamificacao/catalogo";
import { CATCH_MAX, CATCH_SECONDS, PLAY_ENERGY } from "@/lib/gamificacao/pet";

const FRUITS = ["🍎", "🍌", "🍓", "🍇", "🍊", "🍉", "🍒", "🍍"];
type Drop = { id: number; x: number; y: number; speed: number; emoji: string; rock: boolean };

/** Chuva de frutas: arraste o dedo (ou use as setas) para o Vicks pegar as frutas e fugir das pedras. */
export function CatchGame({ look, disabled, reason, onFinish }: { look: AvatarLook; disabled: boolean; reason: string | null; onFinish: (score: number) => void }) {
  const [playing, setPlaying] = useState(false);
  const [drops, setDrops] = useState<Drop[]>([]);
  const [score, setScore] = useState(0);
  const [left, setLeft] = useState(CATCH_SECONDS);
  const [x, setX] = useState(0.5);
  const [flash, setFlash] = useState<"yum" | "ouch" | null>(null);
  const [last, setLast] = useState<number | null>(null);
  const st = useRef({ x: 0.5, drops: [] as Drop[], score: 0, id: 0, spawn: 0, t0: 0, prev: 0 });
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
      flashTimer = setTimeout(() => setFlash(null), 350);
    };
    const loop = (t: number) => {
      if (!s.t0) s.t0 = s.prev = t;
      const dt = Math.min(0.05, (t - s.prev) / 1000);
      s.prev = t;
      const elapsed = (t - s.t0) / 1000;
      // Fica mais rápido e com mais coisas caindo com o tempo.
      s.spawn -= dt;
      if (s.spawn <= 0) {
        const rock = Math.random() < 0.18 + elapsed / 300;
        s.drops.push({ id: s.id++, x: 0.08 + Math.random() * 0.84, y: -8, speed: 38 + Math.random() * 18 + elapsed * 1.4, emoji: rock ? "🪨" : FRUITS[Math.floor(Math.random() * FRUITS.length)], rock });
        s.spawn = Math.max(0.32, 0.75 - elapsed / 60);
      }
      const keep: Drop[] = [];
      for (const d of s.drops) {
        d.y += d.speed * dt;
        // Pega na altura do cestinho (topo da cabeça do Vicks).
        if (d.y >= 54 && d.y <= 70 && Math.abs(d.x - s.x) < 0.13) {
          if (d.rock) {
            s.score = Math.max(0, s.score - 2);
            hit("ouch");
          } else {
            s.score += 1;
            hit("yum");
          }
          continue;
        }
        if (d.y < 105) keep.push(d);
      }
      s.drops = keep;
      setDrops([...keep]);
      setScore(s.score);
      const rest = Math.max(0, CATCH_SECONDS - elapsed);
      setLeft(Math.ceil(rest));
      if (rest <= 0) {
        setPlaying(false);
        setLast(s.score);
        done.current(Math.min(CATCH_MAX, s.score));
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
    st.current = { x: 0.5, drops: [], score: 0, id: 0, spawn: 0.4, t0: 0, prev: 0 };
    setX(0.5);
    setScore(0);
    setDrops([]);
    setLeft(CATCH_SECONDS);
    setPlaying(true);
  };

  return (
    <section className="rounded-3xl bg-gradient-to-b from-[#ffb3d1] via-[#ffd9a8] to-[#bfe8a6] p-4 shadow-lg">
      <div className="flex items-center justify-between text-sm font-bold text-navy-900">
        <span>🍓 Chuva de frutas</span>
        <span>
          {score} {score === 1 ? "fruta" : "frutas"} · ⏱ {left}s
        </span>
      </div>

      <div
        ref={area}
        onPointerMove={follow}
        onPointerDown={follow}
        className="relative mx-auto mt-3 h-72 max-w-sm touch-none overflow-hidden rounded-2xl bg-gradient-to-b from-[#8fd3ff] to-[#e6f7ff] select-none"
      >
        {/* nuvenzinhas */}
        <span aria-hidden className="absolute top-3 left-4 text-3xl opacity-80">☁️</span>
        <span aria-hidden className="absolute top-8 right-6 text-2xl opacity-70">☁️</span>
        {drops.map((d) => (
          <span key={d.id} aria-hidden className="absolute text-3xl" style={{ left: `calc(${d.x * 100}% - 1rem)`, top: `${d.y}%` }}>
            {d.emoji}
          </span>
        ))}
        <div className="absolute bottom-0 h-6 w-full bg-[#6cc24a]" />
        <div className="absolute bottom-1 h-24 w-20 transition-[left] duration-75" style={{ left: `calc(${x * 100}% - 2.5rem)` }}>
          {/* cestinho na cabeça para pegar as frutas */}
          <span aria-hidden className="absolute -top-9 left-1/2 z-10 -translate-x-1/2 text-[2.6rem] leading-none drop-shadow">
            🧺
          </span>
          <Avatar look={{ ...look, equipped: { ...look.equipped, fundo: undefined } }} animated expression={flash === "ouch" ? "triste" : flash === "yum" ? "feliz" : "normal"} bare className="size-full" title="Vicks" />
        </div>
        {flash && (
          <span className={cn("absolute inset-x-0 top-1/3 text-center font-display text-2xl font-black drop-shadow", flash === "yum" ? "text-[#e0457b]" : "text-navy-800")}>
            {flash === "yum" ? "Nham!" : "Ai! −2"}
          </span>
        )}
        {!playing && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-1 bg-white/55 px-6 text-center text-navy-900">
            {last !== null && <p className="font-display text-2xl font-black">{last} frutas!</p>}
            <p className="text-sm font-semibold">Arraste o dedo para o Vicks pegar as frutas. Cuidado com as pedras 🪨 (−2).</p>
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
          <p className="mt-2 text-center text-xs text-navy-900/80">{reason ?? "Cada fruta deixa o Vicks mais feliz e ainda mata um pouquinho a fome."}</p>
        </>
      )}
    </section>
  );
}
