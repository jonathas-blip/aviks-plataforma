"use client";

import { memo, useEffect, useRef, useState } from "react";
import { Avatar } from "@/components/avatar";
import { cn } from "@/lib/cn";
import type { AvatarLook } from "@/lib/gamificacao/catalogo";
import type { TapBoard } from "@/lib/data/pet";
import { DUEL_POINTS, PLAY_ENERGY, TAP_LIVES, TAP_MAX } from "@/lib/gamificacao/pet";

/**
 * Jogos de ação do Vicks, rodando com requestAnimationFrame e estado em refs (a tela só redesenha o necessário):
 * - Toque rápido: coisas boas caem cada vez mais rápido; toque nelas. Bomba tocada = fim; 3 coisas boas no chão = fim.
 * - Duelo com o Vicks: bolinha quicando; você defende o gol de baixo, o Vicks o de cima. Primeiro a 5 vence.
 */

const fmt = (s: number) => (s >= 60 ? `${Math.floor(s / 60)}min${String(s % 60).padStart(2, "0")}s` : `${s}s`);

function StartButton({ disabled, again, onClick, label = "Começar" }: { disabled: boolean; again: boolean; onClick: () => void; label?: string }) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className="mt-3 flex min-h-12 w-full items-center justify-center rounded-xl bg-gold-500 text-sm font-bold text-navy-950 shadow disabled:opacity-60"
    >
      {again ? "Jogar de novo" : label} · gasta {PLAY_ENERGY}% de energia
    </button>
  );
}

/* ------------------------------------------------------------------ Toque rápido */

const GOOD = ["🍎", "🍓", "🍌", "🍇", "🍊", "⭐", "🪙", "🍒", "🧁"];
type Drop = { id: number; x: number; y: number; v: number; emoji: string; bomb: boolean; popped?: number };
/** Foto do jogo a cada quadro (a tela desenha a partir dela; o estado vivo fica na ref). */
type TapView = { drops: Drop[]; score: number; lives: number; seconds: number; flash: boolean };
const TAP_START: TapView = { drops: [], score: 0, lives: TAP_LIVES, seconds: 0, flash: false };
const ARENA_H = 440;
const SIZE = 56;

export function TapGame({ board, disabled, reason, onFinish }: { board: TapBoard; disabled: boolean; reason: string | null; onFinish: (score: number, seconds: number) => void }) {
  const [playing, setPlaying] = useState(false);
  const [view, setView] = useState<TapView>(TAP_START);
  const [last, setLast] = useState<{ score: number; seconds: number; why: string } | null>(null);
  const [best, setBest] = useState(board.mine?.score ?? 0);
  const arena = useRef<HTMLDivElement>(null);
  const g = useRef({ drops: [] as Drop[], score: 0, lives: TAP_LIVES, t0: 0, last: 0, spawnIn: 0, id: 0, over: false, flash: 0 });

  const end = (why: string) => {
    const s = g.current;
    if (s.over) return;
    s.over = true;
    const seconds = Math.round((performance.now() - s.t0) / 1000);
    const score = Math.min(TAP_MAX, s.score);
    setPlaying(false);
    setLast({ score, seconds, why });
    setBest((b) => Math.max(b, score));
    onFinish(score, seconds);
  };

  useEffect(() => {
    if (!playing) return;
    let raf = 0;
    const loop = (now: number) => {
      const s = g.current;
      if (s.over) return;
      const dt = Math.min(0.05, (now - s.last) / 1000);
      s.last = now;
      const t = (now - s.t0) / 1000;
      const w = arena.current?.clientWidth ?? 320;
      // Fica mais difícil com o tempo: cai mais rápido, aparece mais vezes e vem mais bomba.
      s.spawnIn -= dt * 1000;
      if (s.spawnIn <= 0) {
        const bomb = Math.random() < Math.min(0.32, 0.14 + t * 0.004);
        s.drops.push({ id: s.id++, x: Math.random() * (w - SIZE), y: -SIZE, v: Math.min(560, 130 + t * 9) * (0.85 + Math.random() * 0.3), emoji: bomb ? "💣" : GOOD[Math.floor(Math.random() * GOOD.length)], bomb });
        s.spawnIn = Math.max(260, 850 - t * 16);
      }
      for (const d of s.drops) if (!d.popped) d.y += d.v * dt;
      const missed = s.drops.filter((d) => !d.popped && !d.bomb && d.y > ARENA_H);
      if (missed.length) {
        s.lives -= missed.length;
        s.flash = now;
      }
      s.drops = s.drops.filter((d) => (d.popped ? now - d.popped < 300 : d.y <= ARENA_H));
      if (s.lives <= 0) return end("Deixou cair 3 coisas boas.");
      setView({ drops: s.drops.map((d) => ({ ...d })), score: s.score, lives: s.lives, seconds: Math.floor(t), flash: now - s.flash < 250 });
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- o laço lê tudo de g (ref); end só muda de identidade
  }, [playing]);

  const start = () => {
    const now = performance.now();
    g.current = { drops: [], score: 0, lives: TAP_LIVES, t0: now, last: now, spawnIn: 300, id: 0, over: false, flash: 0 };
    setView(TAP_START);
    setLast(null);
    setPlaying(true);
  };

  // now = e.timeStamp do toque (mesmo relógio do performance.now usado no laço).
  const hit = (id: number, now: number) => {
    const s = g.current;
    const d = s.drops.find((x) => x.id === id);
    if (!d || s.over || d.popped) return;
    if (d.bomb) {
      d.emoji = "💥";
      d.popped = now;
      return end("Tocou na bomba! 💥");
    }
    d.popped = now;
    s.score += 1;
  };

  const newRecord = last !== null && last.score > 0 && last.score >= best && last.score > (board.mine?.score ?? 0);

  return (
    <section className="rounded-3xl bg-gradient-to-b from-[#ff8a3d] to-[#e8503a] p-4 text-white shadow-lg">
      <div className="flex items-center justify-between text-sm font-semibold">
        <span>⚡ Toque rápido</span>
        {playing ? (
          <span>
            {"❤️".repeat(Math.max(0, view.lives))}
            {"🖤".repeat(TAP_LIVES - Math.max(0, view.lives))} · {view.score} pts · {fmt(view.seconds)}
          </span>
        ) : (
          <span>Recorde: {best} pts</span>
        )}
      </div>

      {playing ? (
        <div
          ref={arena}
          className={cn("relative mt-3 touch-none overflow-hidden rounded-2xl bg-gradient-to-b from-[#fff4e0] to-[#ffe0c2] select-none", view.flash && "bg-[#ffb4a8]")}
          style={{ height: ARENA_H }}
        >
          {view.drops.map((d) => (
            <button
              key={d.id}
              type="button"
              aria-label={d.bomb ? "Bomba: não toque" : "Toque para pegar"}
              onPointerDown={(e) => {
                e.preventDefault();
                hit(d.id, e.timeStamp);
              }}
              className={cn("absolute flex items-center justify-center text-[2.6rem] leading-none transition-[transform,opacity] duration-200", d.popped && "scale-150 opacity-0")}
              style={{ left: d.x, top: d.y, width: SIZE, height: SIZE }}
            >
              {d.emoji}
            </button>
          ))}
        </div>
      ) : (
        <>
          {last && (
            <p className="vicks-pop mt-3 rounded-xl bg-white/15 p-3 text-center text-sm">
              {last.why} <b>{last.score} pontos</b> em {fmt(last.seconds)}. {newRecord ? "🏆 Novo recorde!" : ""}
            </p>
          )}
          <StartButton disabled={disabled} again={!!last} onClick={start} />
          <p className="mt-2 text-center text-xs text-white/90">
            {reason ?? `Toque nas frutas, estrelas e moedas antes que cheguem ao chão. Cuidado com a 💣: tocou, perdeu! Fica cada vez mais rápido. A 1ª brincadeira do dia vale 2 Vicoins.`}
          </p>
          <Ranking board={board} />
        </>
      )}
    </section>
  );
}

/** Ranking dos maiores placares entre todos os tutores (primeiro nome). */
function Ranking({ board }: { board: TapBoard }) {
  const medal = ["🥇", "🥈", "🥉"];
  return (
    <div className="mt-3 rounded-2xl bg-white/85 p-3">
      <p className="text-center text-sm font-black text-navy-900">🏆 Ranking do Toque rápido</p>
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
              <span className="text-xs text-navy-900/70">⏱ {fmt(r.best_seconds)}</span>
              <span className="w-16 text-right font-bold text-navy-900">{r.best_score} pts</span>
            </li>
          ))}
        </ol>
      )}
      <p className="mt-2 text-center text-[11px] text-navy-900/70">Chame os amigos para o Aviks e desafie o seu recorde!</p>
    </div>
  );
}

/* ------------------------------------------------------------------ Duelo com o Vicks */

const DUEL_H = 460;
const PADDLE_W = 84;
const PADDLE_H = 14;
const BALL = 18;
/** Altura da raquete do Vicks (abaixo do rostinho dele). */
const VICKS_Y = 56;

/** Rostinho do Vicks na raquete dele: memo para não redesenhar o SVG a cada quadro. */
const VicksFace = memo(function VicksFace({ look }: { look: AvatarLook }) {
  return <Avatar look={{ ...look, equipped: { ...look.equipped, fundo: undefined } }} bare crop className="size-12" />;
});

type DuelView = { me: number; vicks: number; px: number; vx: number; bx: number; by: number; msg: string };

export function DuelGame({ look, disabled, reason, onFinish }: { look: AvatarLook; disabled: boolean; reason: string | null; onFinish: (me: number, vicks: number) => void }) {
  const [playing, setPlaying] = useState(false);
  const [view, setView] = useState<DuelView>({ me: 0, vicks: 0, px: 0, vx: 0, bx: 0, by: 0, msg: "" });
  const [result, setResult] = useState<{ me: number; vicks: number } | null>(null);
  const arena = useRef<HTMLDivElement>(null);
  const g = useRef({ w: 320, me: 0, vicks: 0, px: 120, vx: 120, bx: 150, by: 220, dx: 0, dy: 0, speed: 260, last: 0, serveAt: 0, msg: "", over: false });

  const serve = (towardMe: boolean, now: number) => {
    const s = g.current;
    s.bx = s.w / 2 - BALL / 2;
    s.by = DUEL_H / 2 - BALL / 2;
    s.speed = 270;
    const ang = (Math.random() * 0.8 - 0.4) * Math.PI * 0.5;
    s.dx = Math.sin(ang);
    s.dy = towardMe ? Math.cos(ang) : -Math.cos(ang);
    s.serveAt = now + 900;
  };

  useEffect(() => {
    if (!playing) return;
    let raf = 0;
    const loop = (now: number) => {
      const s = g.current;
      if (s.over) return;
      const dt = Math.min(0.033, (now - s.last) / 1000);
      s.last = now;
      s.w = arena.current?.clientWidth || s.w;
      // Vicks: segue a bolinha quando ela vai na direção dele, com limite de velocidade (dá para vencer!).
      const target = s.dy < 0 ? s.bx + BALL / 2 - PADDLE_W / 2 : s.w / 2 - PADDLE_W / 2;
      const aiSpeed = 210 + (s.me + s.vicks) * 12;
      s.vx += Math.max(-aiSpeed * dt, Math.min(aiSpeed * dt, target - s.vx));
      s.vx = Math.max(0, Math.min(s.w - PADDLE_W, s.vx));
      if (now >= s.serveAt) {
        s.msg = "";
        s.bx += s.dx * s.speed * dt;
        s.by += s.dy * s.speed * dt;
        if (s.bx <= 0 || s.bx >= s.w - BALL) {
          s.dx = -s.dx;
          s.bx = Math.max(0, Math.min(s.w - BALL, s.bx));
        }
        const hitPaddle = (px: number, py: number, down: boolean) => {
          const inY = down ? s.by + BALL >= py && s.by + BALL <= py + PADDLE_H + 10 : s.by <= py + PADDLE_H && s.by >= py - 10;
          if (!inY || s.bx + BALL < px || s.bx > px + PADDLE_W) return false;
          // Onde bateu na raquete decide o ângulo; cada rebatida acelera um pouco.
          const off = (s.bx + BALL / 2 - (px + PADDLE_W / 2)) / (PADDLE_W / 2);
          const ang = off * 1.0;
          s.dx = Math.sin(ang);
          s.dy = down ? -Math.cos(ang) : Math.cos(ang);
          s.speed = Math.min(620, s.speed * 1.07);
          return true;
        };
        const myY = DUEL_H - 28 - PADDLE_H;
        const vicksY = VICKS_Y;
        if (s.dy > 0) hitPaddle(s.px, myY, true);
        else hitPaddle(s.vx, vicksY, false);
        if (s.by > DUEL_H) {
          s.vicks += 1;
          s.msg = "Ponto do Vicks!";
          serve(true, now);
        } else if (s.by < -BALL) {
          s.me += 1;
          s.msg = "Ponto seu!";
          serve(false, now);
        }
        if (s.me >= DUEL_POINTS || s.vicks >= DUEL_POINTS) {
          s.over = true;
          setPlaying(false);
          setResult({ me: s.me, vicks: s.vicks });
          onFinish(s.me, s.vicks);
          return;
        }
      }
      setView({ me: s.me, vicks: s.vicks, px: s.px, vx: s.vx, bx: s.bx, by: s.by, msg: s.msg });
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- o laço lê tudo de g (ref)
  }, [playing]);

  const start = () => {
    const now = performance.now();
    // A arena está escondida antes de começar: mede pela caixa do jogo (menos o espaçamento interno).
    const w = (arena.current?.parentElement?.clientWidth ?? 352) - 32;
    g.current = { w, me: 0, vicks: 0, px: w / 2 - PADDLE_W / 2, vx: w / 2 - PADDLE_W / 2, bx: 0, by: 0, dx: 0, dy: 0, speed: 270, last: now, serveAt: 0, msg: "Prepare-se!", over: false };
    serve(Math.random() < 0.5, now);
    setResult(null);
    setPlaying(true);
  };

  const move = (e: React.PointerEvent) => {
    const r = arena.current?.getBoundingClientRect();
    if (!r) return;
    g.current.px = Math.max(0, Math.min(r.width - PADDLE_W, e.clientX - r.left - PADDLE_W / 2));
  };

  const s = view;
  return (
    <section className="rounded-3xl bg-gradient-to-b from-[#1f7a8c] to-[#155e6e] p-4 text-white shadow-lg">
      <div className="flex items-center justify-between text-sm font-semibold">
        <span>🏓 Duelo com o Vicks</span>
        <span>
          Você {playing ? s.me : (result?.me ?? 0)} × {playing ? s.vicks : (result?.vicks ?? 0)} Vicks
        </span>
      </div>

      {/* A arena fica sempre montada (mede a largura antes de começar). */}
      <div
        ref={arena}
        onPointerDown={move}
        onPointerMove={move}
        className={cn("relative mt-3 touch-none overflow-hidden rounded-2xl bg-[#0e3f4a] select-none", !playing && "hidden")}
        style={{ height: DUEL_H }}
      >
        {/* Campo: linha do meio e gols */}
        <div aria-hidden className="absolute inset-x-0 top-1/2 border-t-2 border-dashed border-white/25" />
        <div aria-hidden className="absolute inset-x-6 top-0 h-2 rounded-b bg-[#ef4444]/70" />
        <div aria-hidden className="absolute inset-x-6 bottom-0 h-2 rounded-t bg-gold-500/80" />
        {/* Raquete do Vicks com o rostinho dele */}
        <div className="absolute" style={{ left: s.vx, top: VICKS_Y, width: PADDLE_W }}>
          <div className="absolute -top-11 left-1/2 -translate-x-1/2">
            <VicksFace look={look} />
          </div>
          <div className="rounded-full bg-[#ef4444] shadow" style={{ height: PADDLE_H }} />
        </div>
        {/* Sua raquete */}
        <div className="absolute rounded-full bg-gold-500 shadow" style={{ left: s.px, top: DUEL_H - 28 - PADDLE_H, width: PADDLE_W, height: PADDLE_H }} />
        {/* Bolinha */}
        <div className="absolute rounded-full bg-white shadow-[0_0_10px_rgba(255,255,255,.8)]" style={{ left: s.bx, top: s.by, width: BALL, height: BALL }} />
        {s.msg && <p className="absolute inset-x-0 top-1/2 -translate-y-1/2 text-center font-display text-2xl font-black drop-shadow">{s.msg}</p>}
        <p className="pointer-events-none absolute inset-x-0 bottom-1 text-center text-[10px] text-white/50">Arraste o dedo para mover a sua raquete</p>
      </div>

      {!playing && (
        <>
          {result && (
            <p className="vicks-pop mt-3 rounded-xl bg-white/15 p-3 text-center text-sm">
              {result.me >= DUEL_POINTS ? `🏆 Você venceu por ${result.me} a ${result.vicks}!` : `O Vicks venceu por ${result.vicks} a ${result.me}. Revanche?`}
            </p>
          )}
          <StartButton disabled={disabled} again={!!result} onClick={start} label="Desafiar o Vicks" />
          <p className="mt-2 text-center text-xs text-white/90">
            {reason ?? `A bolinha quica nas paredes: defenda o seu gol (embaixo) e faça a bola passar pelo Vicks. Quem fizer ${DUEL_POINTS} pontos primeiro vence. A 1ª brincadeira do dia vale 2 Vicoins.`}
          </p>
        </>
      )}
    </section>
  );
}
