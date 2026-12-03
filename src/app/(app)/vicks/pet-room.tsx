"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import Link from "next/link";
import { Loader2, Moon, Pencil, ShoppingBag, Sun } from "lucide-react";
import { Avatar } from "@/components/avatar";
import { VicoinIcon } from "@/components/vicoin";
import { cn } from "@/lib/cn";
import type { AvatarLook } from "@/lib/gamificacao/catalogo";
import type { GameBoard } from "@/lib/data/pet";
import { BAR_INFO, COIN_TIERS, CONSUMABLES, GAME_COINS_DAILY, PLAY_ENERGY, SLEEP_HEALTH_PER_HOUR, SLEEP_PER_HOUR, advance, expressionOf, minutesToFull, mood, type Bars, type Expression, type PetState } from "@/lib/gamificacao/pet";
import { finishDuel, finishMemory, finishOdd, finishTap, giveItem, toggleSleep, type PetResult } from "./actions";
import { DuelGame, TapGame } from "./action-games";
import { MemoryGame, OddOneGame } from "./calm-games";

const fmtWait = (min: number) => (min >= 60 ? `${Math.floor(min / 60)}h${String(min % 60).padStart(2, "0")}` : `${min} min`);

type Tab = "mercado" | "farmacia" | "pocao" | "brincar";
type Game = "toque" | "duelo" | "memoria" | "diferente";

export function PetRoom({ initial, look, balance, boards, potionsToday, playCoinsToday }: { initial: PetState; look: AvatarLook; balance: number; boards: { tap: GameBoard; odd: GameBoard; memory: GameBoard }; potionsToday: string[]; playCoinsToday: number }) {
  const [pet, setPet] = useState(initial);
  const [coins, setCoins] = useState(balance);
  const [tab, setTab] = useState<Tab>("mercado");
  const [msg, setMsg] = useState<PetResult | null>(null);
  const [pending, start] = useTransition();
  const [lightsKey, setLightsKey] = useState(0);
  const [tip, setTip] = useState(false);
  const [game, setGame] = useState<Game>("toque");
  const [gameCoinsToday, setGameCoinsToday] = useState(playCoinsToday);
  const [usedToday, setUsedToday] = useState(() => new Set(potionsToday));
  const [reaction, setReaction] = useState<{ expr: Expression; treat?: string } | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  // Com a tela aberta: na hora em que a energia chega a 100%, o Vicks acorda sozinho (mesma regra do servidor).
  useEffect(() => {
    if (!pet.sleeping) return;
    const t = setTimeout(() => setPet((p) => advance(p)), minutesToFull(pet.energia) * 60_000 + 1000);
    return () => clearTimeout(t);
  }, [pet]);
  const m = mood(pet);
  const expr = reaction?.expr ?? expressionOf(pet);
  const playBlock = pet.sleeping
    ? "O Vicks está dormindo."
    : pet.sick
      ? "O Vicks está doente: dê o remédio da farmácia antes de brincar."
      : pet.hurt
        ? "O Vicks está machucado: um curativo da farmácia e ele volta a brincar."
        : pet.energia < PLAY_ENERGY
          ? "Sem energia para brincar: deixe o Vicks dormir um pouco."
          : null;

  const react = (r: { expr: Expression; treat?: string }) => {
    clearTimeout(timer.current);
    setReaction(r);
    timer.current = setTimeout(() => setReaction(null), 2800);
  };
  useEffect(() => () => clearTimeout(timer.current), []);

  const run = (fn: () => Promise<PetResult>, cost = 0, onOk?: () => void) =>
    start(async () => {
      const r = await fn();
      setMsg(r);
      if (r.pet) setPet(r.pet);
      if (r.ok && cost) setCoins((c) => c - cost);
      if (r.earned) {
        setCoins((c) => c + (r.earned ?? 0));
        setGameCoinsToday((c) => c + (r.earned ?? 0));
      }
      if (r.ok) onOk?.();
    });

  return (
    <div className="space-y-5">
      <Link
        href="/loja"
        className="flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#e5383b] to-[#c81d25] text-sm font-bold text-white shadow-lg shadow-[#c81d25]/30 hover:-translate-y-0.5 hover:from-[#ef4444]"
      >
        <ShoppingBag className="size-5" aria-hidden /> Loja do Vicks: roupas, cabelos e cenários
      </Link>

      {/* Quarto do Vicks */}
      <section
        className={cn(
          "relative overflow-hidden rounded-3xl p-5 text-white shadow-xl",
          pet.sleeping ? "bg-gradient-to-b from-[#0b1430] to-[#1b2a55]" : "bg-gradient-to-b from-[#7cc6f2] via-[#a8dcf7] to-[#d9f0c8]",
        )}
      >
        <div className="flex items-start justify-between gap-3">
          {/* Sem balões: a cena mostra o humor. Só quando ele precisa de algo aparece o "+" com a dica do que fazer. */}
          {m.alert && !pet.sleeping ? (
            <div className="relative">
              <button
                type="button"
                onClick={() => setTip((t) => !t)}
                aria-expanded={tip}
                aria-label="O Vicks precisa de ajuda: ver o que fazer"
                className="flex size-11 items-center justify-center rounded-full bg-[#ef4444] font-display text-2xl leading-none font-black text-white shadow-lg ring-4 ring-white/60 motion-safe:animate-pulse"
              >
                +
              </button>
              {tip && (
                <p role="status" className="vicks-pop absolute top-12 left-0 z-20 w-56 rounded-2xl bg-white px-3 py-2 text-sm text-navy-800 shadow-xl">
                  <span className="mr-1 text-lg" aria-hidden>
                    {m.emoji}
                  </span>
                  {m.text}
                </p>
              )}
            </div>
          ) : (
            <span />
          )}
          <Link href="/loja" className="flex items-center gap-1 rounded-full bg-white/90 py-1 pr-3 pl-1 font-display text-lg font-bold text-[#1f5a9e] shadow" aria-label={`${coins} Vicoins`}>
            <VicoinIcon className="size-7" /> {coins}
          </Link>
        </div>
        {pet.sleeping && (
          <>
            {/* Noite: a luz apaga, lua e estrelinhas piscando */}
            <div key={`off-${lightsKey}`} aria-hidden className="vicks-lights-off pointer-events-none absolute inset-0 bg-black" />
            <span aria-hidden className="absolute top-5 left-5 text-4xl drop-shadow-[0_0_12px_rgba(255,240,180,.8)]">🌙</span>
            {[
              [18, 30, 0],
              [70, 18, 0.6],
              [84, 40, 1.2],
              [30, 52, 0.9],
              [60, 34, 1.6],
              [12, 70, 0.3],
              [90, 62, 1.1],
            ].map(([l, t, d], i) => (
              <span key={i} aria-hidden className="vicks-twinkle absolute text-xs text-yellow-100" style={{ left: `${l}%`, top: `${t}%`, animationDelay: `${d}s` }}>
                ✦
              </span>
            ))}
          </>
        )}
        <div className="relative isolate mx-auto mt-2 h-56 w-44">
          {/* Lápis: editar o básico do Vicks (menino ou menina, cabelo e cores) */}
          <Link
            href="/armario"
            aria-label="Editar o Vicks: menino ou menina, cabelo e cores"
            title="Editar o Vicks"
            className="absolute -top-1 -right-3 z-20 flex size-11 items-center justify-center rounded-full bg-white text-navy-800 shadow-lg ring-2 ring-gold-500 transition-transform hover:scale-105"
          >
            <Pencil className="size-5" aria-hidden />
          </Link>
          <Avatar look={{ ...look, equipped: { ...look.equipped, fundo: undefined } }} animated expression={expr} treat={reaction?.treat} className="relative size-full" title={`Vicks: ${m.text}`} />
          {pet.sleeping && (
            // Caminha: cabeceira atrás, cobertor por cima das perninhas.
            <>
              <div aria-hidden className="absolute -inset-x-4 bottom-0 -z-10 h-20 rounded-t-3xl bg-[#6b4a2b] opacity-90" />
              <div aria-hidden className="vicks-blanket absolute -inset-x-5 bottom-0 h-[38%] rounded-t-[2rem] border-t-4 border-white/70 bg-[repeating-linear-gradient(45deg,#5b7bd5_0_10px,#6f8ee6_10px_20px)] shadow-[0_-4px_12px_rgba(0,0,0,.35)]" />
            </>
          )}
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
          onClick={() => run(() => toggleSleep(!pet.sleeping), 0, () => setLightsKey((k) => k + 1))}
          className={cn("mt-4 flex min-h-12 w-full items-center justify-center gap-2 rounded-xl text-sm font-bold shadow", pet.sleeping ? "bg-gold-500 text-navy-950" : "bg-navy-800 text-white")}
        >
          {pet.sleeping ? <Sun className="size-5" aria-hidden /> : <Moon className="size-5" aria-hidden />}
          {pet.sleeping ? "Acordar o Vicks" : "Colocar para dormir"}
        </button>
        <p className={cn("mt-2 text-center text-xs", pet.sleeping ? "text-white/80" : "text-navy-900/70")}>
          {pet.sleeping
            ? `😴 Dormindo: +${SLEEP_PER_HOUR} de energia e +${SLEEP_HEALTH_PER_HOUR} de saúde por hora · acorda sozinho em ~${fmtWait(minutesToFull(pet.energia))}`
            : `O sono recupera ${SLEEP_PER_HOUR} de energia e ${SLEEP_HEALTH_PER_HOUR} de saúde por hora. Quando cansa, ele dorme sozinho, e acorda sozinho com a energia em 100%. Uma visitinha por dia já basta!`}
        </p>
        {msg?.ok && msg.earned ? (
          <p role="status" className="vicks-pop mt-2 rounded-lg bg-gold-500 px-3 py-2 text-center text-sm font-bold text-navy-950">
            🪙 +{msg.earned} {msg.earned === 1 ? "Vicoin" : "Vicoins"} pelo seu resultado!
          </p>
        ) : null}
        {msg && !msg.ok && (
          <p role="alert" className="mt-2 rounded-lg bg-[#b42318]/85 px-3 py-2 text-center text-sm font-semibold text-white">
            {msg.message}
          </p>
        )}
      </section>

      {/* Abas */}
      <div className="grid grid-cols-4 gap-2" role="tablist">
        {(
          [
            ["mercado", "🛒", "Mercado"],
            ["farmacia", "💊", "Farmácia"],
            ["pocao", "🧪", "Poções"],
            ["brincar", "🎮", "Brincar"],
          ] as [Tab, string, string][]
        ).map(([id, emoji, label]) => (
          <button
            key={id}
            role="tab"
            aria-selected={tab === id}
            type="button"
            onClick={() => setTab(id)}
            className={cn("flex min-h-14 flex-col items-center justify-center rounded-xl px-1 text-xs font-bold", tab === id ? "bg-navy-800 text-white" : "border border-line bg-surface text-navy-800")}
          >
            <span className="text-xl leading-none" aria-hidden>
              {emoji}
            </span>
            {label}
          </button>
        ))}
      </div>

      {tab !== "brincar" ? (
        <div className="space-y-3">
        {tab === "pocao" && (
          <p className="rounded-2xl border border-line bg-surface px-4 py-3 text-sm text-ink-soft">
            🧪 Poções resolvem um problema de uma vez, mas são mais caras e cada uma só pode ser usada <b className="text-navy-800">uma vez por dia</b>.
          </p>
        )}
        <div className={cn("grid grid-cols-2 gap-3", tab === "pocao" ? "sm:grid-cols-3" : "sm:grid-cols-4")}>
          {CONSUMABLES.filter((c) => c.tipo === tab).map((c) => (
            <button
              key={c.slug}
              type="button"
              disabled={pending || pet.sleeping || coins < c.preco || (c.cura === "machucado" && !pet.hurt) || (c.cura === "doente" && !pet.sick) || usedToday.has(c.slug)}
              onClick={() =>
                run(() => giveItem(c.slug), c.preco, () => {
                  if (c.tipo === "pocao") setUsedToday((u) => new Set(u).add(c.slug));
                  react(c.tipo === "mercado" ? { expr: "comendo", treat: c.emoji } : c.tipo === "pocao" ? { expr: "feliz" } : { expr: "remedio" });
                })
              }
              className="flex flex-col items-center rounded-2xl border border-line bg-surface p-3 text-center shadow-sm transition-transform hover:-translate-y-0.5 disabled:opacity-50"
            >
              <span className="text-4xl" aria-hidden>
                {c.emoji}
              </span>
              <span className="mt-1 text-sm font-bold text-navy-800">{c.nome}</span>
              <span className="text-[11px] text-ink-soft">
                {c.tipo === "pocao"
                  ? usedToday.has(c.slug)
                    ? "Usada hoje ✅ · volta amanhã"
                    : `${c.descricao} · 1x por dia`
                  : c.cura
                  ? (c.cura === "machucado" ? pet.hurt : pet.sick)
                    ? `Cura: ${c.cura} ✅`
                    : `Só quando estiver ${c.cura}`
                  : Object.entries(c.efeito)
                      .map(([k, v]) => `${BAR_INFO[k as keyof Bars].emoji}+${v}`)
                      .join(" ")}
              </span>
              <span className="mt-2 inline-flex items-center gap-1 rounded-full bg-[#eaf3fd] px-2.5 py-0.5 text-sm font-bold text-[#1f5a9e]">
                {pending ? <Loader2 className="size-4 animate-spin" aria-hidden /> : <VicoinIcon className="size-4" />} {c.preco}
              </span>
            </button>
          ))}
        </div>
        </div>
      ) : (
        <div className="space-y-3">
          {/* Prêmio dos jogos: quanto já ganhou hoje e o limite */}
          <div className="flex items-center gap-3 rounded-2xl border border-line bg-surface px-4 py-3">
            <VicoinIcon className="size-8 shrink-0" />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-bold text-navy-800">
                Jogos valem Vicoins: {Math.min(gameCoinsToday, GAME_COINS_DAILY)} de {GAME_COINS_DAILY} hoje
              </p>
              <div className="mt-1 h-2 overflow-hidden rounded-full bg-mist">
                <div className="h-full rounded-full bg-gold-500 transition-all" style={{ width: `${(Math.min(gameCoinsToday, GAME_COINS_DAILY) / GAME_COINS_DAILY) * 100}%` }} />
              </div>
              <p className="mt-1 text-[11px] text-ink-soft">
                {gameCoinsToday >= GAME_COINS_DAILY ? "Limite de hoje atingido. Jogue à vontade: amanhã tem mais Vicoins!" : `Até 3 por partida, conforme o resultado: ${COIN_TIERS[game].hint}.`}
              </p>
            </div>
          </div>
          {/* Escolha do jogo */}
          <div className="grid grid-cols-2 gap-2">
            {(
              [
                ["toque", "⚡", "Toque rápido", "Toque em tudo, menos na bomba"],
                ["duelo", "🏓", "Duelo com o Vicks", "Defenda o seu gol"],
                ["memoria", "🧠", "Memória", "Ache os pares de roupinhas"],
                ["diferente", "🔍", "Ache o diferente", "Cada vez mais difícil, com ranking"],
              ] as [Game, string, string, string][]
            ).map(([id, emoji, name, hint]) => (
              <button
                key={id}
                type="button"
                aria-pressed={game === id}
                onClick={() => setGame(id)}
                className={cn(
                  "flex flex-col items-center gap-1 rounded-2xl border-2 p-2 text-center transition-colors",
                  game === id ? "border-navy-800 bg-navy-800 text-white shadow" : "border-line bg-surface text-navy-800 hover:bg-mist",
                )}
              >
                <span className="text-3xl" aria-hidden>
                  {emoji}
                </span>
                <span className="min-w-0">
                  <span className="block text-sm font-bold">{name}</span>
                  <span className={cn("block text-[11px] leading-tight", game === id ? "text-white/75" : "text-ink-soft")}>{hint}</span>
                </span>
              </button>
            ))}
          </div>
          {game === "toque" ? (
            <TapGame board={boards.tap} disabled={!!playBlock} reason={playBlock} onFinish={(score, seconds) => run(() => finishTap(score, seconds), 0, () => score >= 15 && react({ expr: "feliz" }))} />
          ) : game === "duelo" ? (
            <DuelGame look={look} disabled={!!playBlock} reason={playBlock} onFinish={(me, vicks) => run(() => finishDuel(me, vicks), 0, () => react({ expr: "feliz" }))} />
          ) : game === "memoria" ? (
            <MemoryGame look={look} board={boards.memory} disabled={!!playBlock} reason={playBlock} onFinish={(moves, seconds) => run(() => finishMemory(moves, seconds), 0, () => react({ expr: "feliz" }))} />
          ) : (
            <OddOneGame look={look} board={boards.odd} disabled={!!playBlock} reason={playBlock} onFinish={(level, seconds) => run(() => finishOdd(level, seconds), 0, () => level >= 5 && react({ expr: "feliz" }))} />
          )}
        </div>
      )}
    </div>
  );
}
