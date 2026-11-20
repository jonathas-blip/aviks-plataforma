"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import Link from "next/link";
import { Loader2, Moon, Sun } from "lucide-react";
import { Avatar } from "@/components/avatar";
import { VicoinIcon } from "@/components/vicoin";
import { cn } from "@/lib/cn";
import type { AvatarLook } from "@/lib/gamificacao/catalogo";
import { BAR_INFO, CONSUMABLES, KICKS, PLAY_ENERGY, mood, type Bars, type PetState } from "@/lib/gamificacao/pet";
import { finishMatch, giveItem, toggleSleep, type PetResult } from "./actions";

type Tab = "mercado" | "farmacia" | "brincar";

export function PetRoom({ initial, look, balance }: { initial: PetState; look: AvatarLook; balance: number }) {
  const [pet, setPet] = useState(initial);
  const [coins, setCoins] = useState(balance);
  const [tab, setTab] = useState<Tab>("mercado");
  const [msg, setMsg] = useState<PetResult | null>(null);
  const [pending, start] = useTransition();
  const m = mood(pet);

  const run = (fn: () => Promise<PetResult>, cost = 0) =>
    start(async () => {
      const r = await fn();
      setMsg(r);
      if (r.pet) setPet(r.pet);
      if (r.ok && cost) setCoins((c) => c - cost);
    });

  return (
    <div className="space-y-5">
      {/* Quarto do Vicks */}
      <section
        className={cn(
          "relative overflow-hidden rounded-3xl p-5 text-white shadow-xl",
          pet.sleeping ? "bg-gradient-to-b from-[#0b1430] to-[#1b2a55]" : "bg-gradient-to-b from-[#7cc6f2] via-[#a8dcf7] to-[#d9f0c8]",
        )}
      >
        <div className="flex items-start justify-between gap-3">
          <p className={cn("max-w-[15rem] rounded-2xl px-3 py-2 text-sm shadow", pet.sleeping ? "bg-white/15 text-white" : "bg-white text-navy-800")}>
            <span className="mr-1 text-lg" aria-hidden>
              {m.emoji}
            </span>
            {m.text}
          </p>
          <Link href="/loja" className="flex items-center gap-1 rounded-full bg-white/90 py-1 pr-3 pl-1 font-display text-lg font-bold text-[#1f5a9e] shadow" aria-label={`${coins} Vicoins`}>
            <VicoinIcon className="size-7" /> {coins}
          </Link>
        </div>
        <div className="relative mx-auto mt-2 h-56 w-44">
          <Avatar look={{ ...look, equipped: { ...look.equipped, fundo: undefined } }} animated={!pet.sleeping} className="size-full" title="Vicks" />
          {pet.sleeping && <span className="absolute top-2 right-0 animate-pulse font-display text-2xl font-bold text-white/80">Zzz</span>}
        </div>
        <div className="mt-2 grid grid-cols-2 gap-x-4 gap-y-2">
          {(Object.keys(BAR_INFO) as (keyof Bars)[]).map((k) => (
            <div key={k}>
              <div className={cn("flex items-center justify-between text-xs font-semibold", pet.sleeping ? "text-white/85" : "text-navy-900")}>
                <span>
                  {BAR_INFO[k].emoji} {BAR_INFO[k].label}
                </span>
                <span>{Math.round(pet[k])}%</span>
              </div>
              <div className="mt-1 h-2.5 overflow-hidden rounded-full bg-black/15">
                <div className="h-full rounded-full transition-all" style={{ width: `${pet[k]}%`, background: pet[k] < 25 ? "#ef4444" : BAR_INFO[k].color }} />
              </div>
            </div>
          ))}
        </div>
        <button
          type="button"
          disabled={pending}
          onClick={() => run(toggleSleep)}
          className={cn("mt-4 flex min-h-12 w-full items-center justify-center gap-2 rounded-xl text-sm font-bold shadow", pet.sleeping ? "bg-gold-500 text-navy-950" : "bg-navy-800 text-white")}
        >
          {pet.sleeping ? <Sun className="size-5" aria-hidden /> : <Moon className="size-5" aria-hidden />}
          {pet.sleeping ? "Acordar o Vicks" : "Colocar para dormir"}
        </button>
        {msg && (
          <p role="status" className={cn("mt-2 rounded-lg px-3 py-2 text-center text-sm font-semibold", msg.ok ? "bg-white/85 text-navy-800" : "bg-[#b42318]/85 text-white")}>
            {msg.message}
          </p>
        )}
      </section>

      {/* Abas */}
      <div className="grid grid-cols-3 gap-2" role="tablist">
        {(
          [
            ["mercado", "🛒 Mercado"],
            ["farmacia", "💊 Farmácia"],
            ["brincar", "⚽ Brincar"],
          ] as [Tab, string][]
        ).map(([id, label]) => (
          <button
            key={id}
            role="tab"
            aria-selected={tab === id}
            type="button"
            onClick={() => setTab(id)}
            className={cn("min-h-12 rounded-xl text-sm font-bold", tab === id ? "bg-navy-800 text-white" : "border border-line bg-surface text-navy-800")}
          >
            {label}
          </button>
        ))}
      </div>

      {tab !== "brincar" ? (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {CONSUMABLES.filter((c) => c.tipo === tab).map((c) => (
            <button
              key={c.slug}
              type="button"
              disabled={pending || pet.sleeping || coins < c.preco}
              onClick={() => run(() => giveItem(c.slug), c.preco)}
              className="flex flex-col items-center rounded-2xl border border-line bg-surface p-3 text-center shadow-sm transition-transform hover:-translate-y-0.5 disabled:opacity-50"
            >
              <span className="text-4xl" aria-hidden>
                {c.emoji}
              </span>
              <span className="mt-1 text-sm font-bold text-navy-800">{c.nome}</span>
              <span className="text-[11px] text-ink-soft">
                {Object.entries(c.efeito)
                  .map(([k, v]) => `${BAR_INFO[k as keyof Bars].emoji}+${v}`)
                  .join(" ")}
              </span>
              <span className="mt-2 inline-flex items-center gap-1 rounded-full bg-[#eaf3fd] px-2.5 py-0.5 text-sm font-bold text-[#1f5a9e]">
                {pending ? <Loader2 className="size-4 animate-spin" aria-hidden /> : <VicoinIcon className="size-4" />} {c.preco}
              </span>
            </button>
          ))}
        </div>
      ) : (
        <PenaltyGame
          disabled={pet.sleeping || pet.energia < PLAY_ENERGY}
          reason={pet.sleeping ? "O Vicks está dormindo." : pet.energia < PLAY_ENERGY ? "Sem energia para jogar: deixe o Vicks dormir um pouco." : null}
          onFinish={(goals) => run(() => finishMatch(goals))}
        />
      )}
    </div>
  );
}

/** Chute a gol: o goleiro anda de um lado para o outro; escolha o canto e chute. 5 chutes por partida. */
function PenaltyGame({ disabled, reason, onFinish }: { disabled: boolean; reason: string | null; onFinish: (goals: number) => void }) {
  const [playing, setPlaying] = useState(false);
  const [kicks, setKicks] = useState<boolean[]>([]);
  const [shot, setShot] = useState<{ zone: number; goal: boolean } | null>(null);
  const [keeper, setKeeper] = useState(0);
  const t0 = useRef(0);
  const frame = useRef(0);

  useEffect(() => {
    if (!playing) return;
    t0.current = performance.now();
    const loop = (t: number) => {
      // Goleiro: vai e volta, com velocidade que muda um pouco (fica difícil prever).
      const s = (t - t0.current) / 1000;
      setKeeper(Math.sin(s * 2.6) * 0.75 + Math.sin(s * 5.3) * 0.25);
      frame.current = requestAnimationFrame(loop);
    };
    frame.current = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(frame.current);
  }, [playing]);

  const kick = (zone: number) => {
    if (shot) return;
    const keeperZone = keeper < -0.33 ? -1 : keeper > 0.33 ? 1 : 0;
    const goal = keeperZone !== zone;
    setShot({ zone, goal });
    setTimeout(() => {
      const next = [...kicks, goal];
      setKicks(next);
      setShot(null);
      if (next.length >= KICKS) {
        setPlaying(false);
        onFinish(next.filter(Boolean).length);
      }
    }, 900);
  };

  const goals = kicks.filter(Boolean).length;
  return (
    <section className="rounded-3xl bg-gradient-to-b from-[#2f9e57] to-[#1f7a40] p-4 text-white shadow-lg">
      <div className="flex items-center justify-between text-sm font-semibold">
        <span>⚽ Chute a gol</span>
        <span>
          {goals} {goals === 1 ? "gol" : "gols"} · chute {Math.min(kicks.length + 1, KICKS)}/{KICKS}
        </span>
      </div>

      {/* Gol */}
      <div className="relative mx-auto mt-3 h-32 max-w-sm rounded-t-lg border-4 border-b-0 border-white bg-[repeating-linear-gradient(45deg,rgba(255,255,255,.15)_0_6px,transparent_6px_12px)]">
        <span
          aria-hidden
          className="absolute bottom-0 text-5xl transition-transform"
          style={{ left: `calc(50% + ${keeper * 38}% - 1.5rem)` }}
        >
          🧤
        </span>
        {shot && (
          <span aria-hidden className="absolute text-3xl" style={{ left: `calc(50% + ${shot.zone * 33}% - 1rem)`, top: "30%" }}>
            ⚽
          </span>
        )}
        {shot && (
          <span className={cn("absolute inset-x-0 -top-1 text-center font-display text-2xl font-black drop-shadow", shot.goal ? "text-gold-500" : "text-white")}>
            {shot.goal ? "GOOOL!" : "Defendeu!"}
          </span>
        )}
      </div>
      <div className="mx-auto h-10 max-w-sm border-t-4 border-white/70 text-center text-3xl">{!shot && playing && "⚽"}</div>

      {playing ? (
        <div className="mt-2 grid grid-cols-3 gap-2">
          {[
            [-1, "⬅️ Esquerda"],
            [0, "⬆️ Meio"],
            [1, "Direita ➡️"],
          ].map(([z, label]) => (
            <button key={z} type="button" disabled={!!shot} onClick={() => kick(z as number)} className="min-h-12 rounded-xl bg-white text-sm font-bold text-[#1f7a40] shadow disabled:opacity-60">
              {label}
            </button>
          ))}
        </div>
      ) : (
        <>
          <button
            type="button"
            disabled={disabled}
            onClick={() => {
              setKicks([]);
              setPlaying(true);
            }}
            className="mt-2 flex min-h-12 w-full items-center justify-center rounded-xl bg-gold-500 text-sm font-bold text-navy-950 shadow disabled:opacity-60"
          >
            {kicks.length ? "Jogar de novo" : "Começar partida"} · gasta {PLAY_ENERGY}% de energia
          </button>
          <p className="mt-2 text-center text-xs text-white/85">{reason ?? "Escolha o canto na hora certa, longe do goleiro. Cada gol deixa o Vicks mais feliz."}</p>
        </>
      )}
    </section>
  );
}
