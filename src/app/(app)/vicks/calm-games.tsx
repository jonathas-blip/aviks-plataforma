"use client";

import { useEffect, useRef, useState } from "react";
import { Avatar } from "@/components/avatar";
import { cn } from "@/lib/cn";
import { FULL_OUTFITS, ITEMS, type AvatarLook, type Slot } from "@/lib/gamificacao/catalogo";
import { MEMORY_PAIRS, ODD_LIVES, PLAY_ENERGY } from "@/lib/gamificacao/pet";
import type { GameBoard } from "@/lib/data/pet";
import { GameRanking, fmtTime } from "./game-ranking";

/**
 * Jogos calmos do Vicks (sem pressa nem reflexo): Jogo da memória com o Vicks vestindo roupinhas da loja e
 * "Ache o diferente" (9 Vicks iguais, um com uma peça trocada). Tudo é sorteado no aparelho; o servidor só
 * recebe o resultado (jogadas ou acertos) e transforma em alegria.
 */

const shuffle = <T,>(a: T[]) => {
  const b = [...a];
  for (let i = b.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [b[i], b[j]] = [b[j], b[i]];
  }
  return b;
};

/** Peças que servem para o Vicks deste usuário (as de menina só quando ele é menina). */
function pool(look: AvatarLook, slot: Slot, opts: { noFull?: boolean } = {}) {
  return ITEMS.filter((i) => i.slot === slot && (!i.menina || look.base === "mulher") && !(opts.noFull && FULL_OUTFITS.has(i.slug))).map((i) => i.slug);
}

/** O Vicks da pessoa (corpo, cabelo e cores) com outra roupa, sem cenário. */
const dressed = (look: AvatarLook, equipped: AvatarLook["equipped"]): AvatarLook => ({ ...look, equipped: { ...equipped, fundo: undefined } });

function StartButton({ disabled, again, onClick }: { disabled: boolean; again: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className="mt-3 flex min-h-12 w-full items-center justify-center rounded-xl bg-gold-500 text-sm font-bold text-navy-950 shadow disabled:opacity-60"
    >
      {again ? "Jogar de novo" : "Começar"} · gasta {PLAY_ENERGY}% de energia
    </button>
  );
}

/* ------------------------------------------------------------------ Jogo da memória */

type Card = { id: number; pair: number; look: AvatarLook };

function newDeck(look: AvatarLook): Card[] {
  const tops = shuffle(pool(look, "roupa")).slice(0, MEMORY_PAIRS);
  const hats = shuffle(pool(look, "cabeca"));
  const pants = pool(look, "calca", {});
  const faces = tops.map((roupa, i) =>
    dressed(look, {
      roupa,
      calca: FULL_OUTFITS.has(roupa) ? undefined : pants[i % pants.length],
      // Metade dos pares ganha um chapéu: fica mais bonito e um pouco mais difícil.
      cabeca: i % 2 === 0 ? hats[i] : undefined,
    }),
  );
  return shuffle(faces.flatMap((f, pair) => [0, 1].map((k) => ({ id: pair * 2 + k, pair, look: f }))));
}

export function MemoryGame({ look, board, disabled, reason, onFinish }: { look: AvatarLook; board: GameBoard; disabled: boolean; reason: string | null; onFinish: (moves: number, seconds: number) => void }) {
  const [deck, setDeck] = useState<Card[] | null>(null);
  const [open, setOpen] = useState<number[]>([]);
  const [found, setFound] = useState<Set<number>>(new Set());
  const [moves, setMoves] = useState(0);
  const [done, setDone] = useState<{ moves: number; seconds: number } | null>(null);
  // Recorde de velocidade: menor tempo (null = ainda não tem).
  const [best, setBest] = useState<number | null>(board.mine?.seconds ?? null);
  // Relógio: começa no primeiro toque numa carta (dá tempo de se preparar) e para no último par.
  const t0 = useRef(0);
  const [elapsed, setElapsed] = useState(0);
  useEffect(() => {
    if (!deck) return;
    const id = setInterval(() => t0.current && setElapsed((performance.now() - t0.current) / 1000), 100);
    return () => clearInterval(id);
  }, [deck]);

  const start = () => {
    t0.current = 0;
    setElapsed(0);
    setDeck(newDeck(look));
    setOpen([]);
    setFound(new Set());
    setMoves(0);
    setDone(null);
  };

  // now = e.timeStamp do toque (mesmo relógio do performance.now usado no relógio da tela).
  const flip = (c: Card, now: number) => {
    if (!deck || open.length === 2 || open.includes(c.id) || found.has(c.pair)) return;
    if (!t0.current) t0.current = now;
    const next = [...open, c.id];
    setOpen(next);
    if (next.length < 2) return;
    const m = moves + 1;
    setMoves(m);
    const [a, b] = next.map((id) => deck.find((d) => d.id === id)!);
    if (a.pair === b.pair) {
      const f = new Set(found).add(a.pair);
      setFound(f);
      setOpen([]);
      if (f.size === MEMORY_PAIRS) {
        const seconds = Math.max(1, Math.round((now - t0.current) / 1000));
        setDone({ moves: m, seconds });
        setBest((b) => (b === null ? seconds : Math.min(b, seconds)));
        setDeck(null);
        onFinish(m, seconds);
      }
    } else {
      setTimeout(() => setOpen([]), 900);
    }
  };

  return (
    <section className="rounded-3xl bg-gradient-to-b from-[#1f3f66] to-[#183653] p-4 text-white shadow-lg">
      <div className="flex items-center justify-between text-sm font-semibold">
        <span>🧠 Jogo da memória</span>
        {deck ? (
          <span>
            {found.size}/{MEMORY_PAIRS} pares · {moves} {moves === 1 ? "jogada" : "jogadas"} · ⏱ {elapsed.toFixed(1)}s
          </span>
        ) : (
          <span>Recorde: {best === null ? "—" : fmtTime(best)}</span>
        )}
      </div>

      {deck ? (
        <div className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-4">
          {deck.map((c) => {
            const shown = open.includes(c.id) || found.has(c.pair);
            return (
              <button
                key={c.id}
                type="button"
                onClick={(e) => flip(c, e.timeStamp)}
                aria-label={shown ? "Carta virada" : "Virar carta"}
                className={cn(
                  "relative aspect-[3/4] overflow-hidden rounded-xl shadow transition-transform active:scale-95",
                  shown ? "bg-gradient-to-b from-[#d9efff] to-[#f7fbff]" : "bg-gold-500",
                  found.has(c.pair) && "ring-4 ring-[#34d399]",
                )}
              >
                {shown ? (
                  <Avatar look={c.look} bare crop className="absolute inset-1" />
                ) : (
                  <span aria-hidden className="absolute inset-1.5 flex items-center justify-center rounded-lg border-2 border-navy-800/25 bg-[repeating-linear-gradient(45deg,#d8b46c_0_8px,#c5a15b_8px_16px)] font-display text-3xl font-black text-navy-800">
                    V
                  </span>
                )}
              </button>
            );
          })}
        </div>
      ) : (
        <>
          {done !== null && (
            <p className="vicks-pop mt-3 rounded-xl bg-white/10 p-3 text-center text-sm">
              🎉 Todos os pares em <b>{fmtTime(done.seconds)}</b> ({done.moves} jogadas)!{" "}
              {done.seconds <= (board.mine?.seconds ?? Infinity) ? "🏆 Novo recorde de velocidade!" : best !== null ? `Seu recorde é ${fmtTime(best)}. Dá para ser mais rápido?` : ""}
            </p>
          )}
          <StartButton disabled={disabled} again={done !== null} onClick={start} />
          <p className="mt-2 text-center text-xs text-white/80">
            {reason ?? `Vire duas cartas e ache o Vicks com a mesma roupa. O relógio começa no primeiro toque: acerte os ${MEMORY_PAIRS} pares o mais rápido que conseguir. Menos jogadas também valem mais Vicoins.`}
          </p>
          <GameRanking title="Ranking da Memória (mais rápidos)" board={board} scoreLabel={(n) => `${n} jogadas`} byTime />
        </>
      )}
    </section>
  );
}

/* ------------------------------------------------------------------ Ache o diferente */

/**
 * Dificuldade por rodada (n começa em 0): grade maior, peça trocada mais discreta e menos tempo.
 * Grade: 9 → 12 → 16 → 20 Vicks. Peça: roupa → chapéu/calça → calça/sapato → sapato/acessório.
 */
function level(n: number): { cells: number; cols: number; slots: Slot[]; time: number } {
  const cells = n < 3 ? 9 : n < 7 ? 12 : n < 12 ? 16 : 20;
  const slots: Slot[] = n < 2 ? ["roupa"] : n < 5 ? ["cabeca", "calca"] : n < 9 ? ["calca", "sapatos"] : ["sapatos", "acessorio"];
  return { cells, cols: cells <= 12 ? 3 : 4, slots, time: Math.max(5, 15 - n * 0.7) };
}

type Round = { base: AvatarLook; odd: AvatarLook; at: number; slot: Slot; cells: number; cols: number; time: number };

function newRound(look: AvatarLook, n: number): Round {
  const lv = level(n);
  const slot = lv.slots[Math.floor(Math.random() * lv.slots.length)];
  const pick = (s: Slot) => shuffle(pool(look, s, { noFull: true }));
  const eq: AvatarLook["equipped"] = { roupa: pick("roupa")[0], calca: pick("calca")[0], cabeca: pick("cabeca")[0], sapatos: pick("sapatos")[0] };
  if (slot === "acessorio" || n >= 9) eq.acessorio = pick("acessorio")[0];
  const other = pick(slot).find((s) => s !== eq[slot])!;
  return { base: dressed(look, eq), odd: dressed(look, { ...eq, [slot]: other }), at: Math.floor(Math.random() * lv.cells), slot, cells: lv.cells, cols: lv.cols, time: lv.time };
}

const SLOT_NAME: Record<Slot, string> = { roupa: "a roupa", cabeca: "o chapéu", calca: "a calça", sapatos: "o sapato", acessorio: "o acessório", laco: "o laço", fundo: "o fundo", equipamento: "o equipamento" };

export function OddOneGame({ look, board, disabled, reason, onFinish }: { look: AvatarLook; board: GameBoard; disabled: boolean; reason: string | null; onFinish: (level: number, seconds: number) => void }) {
  const [round, setRound] = useState<Round | null>(null);
  const [n, setN] = useState(0);
  const [lives, setLives] = useState(ODD_LIVES);
  const [missed, setMissed] = useState<number[]>([]);
  const [right, setRight] = useState(false);
  const [clock, setClock] = useState({ total: 0, left: 1 });
  const [done, setDone] = useState<{ level: number; seconds: number; why: string } | null>(null);
  const [best, setBest] = useState(board.mine?.score ?? 0);
  const t = useRef({ start: 0, roundStart: 0, over: false });

  const finish = (lv: number, why: string) => {
    if (t.current.over) return;
    t.current.over = true;
    const seconds = Math.round((Date.now() - t.current.start) / 1000);
    setRound(null);
    setDone({ level: lv, seconds, why });
    setBest((b) => Math.max(b, lv));
    onFinish(lv, seconds);
  };

  // Relógio: tempo total da partida e o que resta da rodada (pausa enquanto mostra o acerto).
  useEffect(() => {
    if (!round || right) return;
    const id = setInterval(() => {
      const now = Date.now();
      const left = round.time - (now - t.current.roundStart) / 1000;
      setClock({ total: Math.floor((now - t.current.start) / 1000), left: Math.max(0, left) / round.time });
      if (left <= 0) finish(n, `Acabou o tempo! Era ${SLOT_NAME[round.slot]}.`);
    }, 100);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- finish lê o estado pela ref; reinicia a cada rodada
  }, [round, right, n]);

  const start = () => {
    const now = Date.now();
    t.current = { start: now, roundStart: now, over: false };
    setN(0);
    setLives(ODD_LIVES);
    setMissed([]);
    setRight(false);
    setDone(null);
    setClock({ total: 0, left: 1 });
    setRound(newRound(look, 0));
  };

  const tap = (i: number) => {
    if (!round || right || missed.includes(i) || t.current.over) return;
    if (i !== round.at) {
      setMissed([...missed, i]);
      const l = lives - 1;
      setLives(l);
      if (l <= 0) finish(n, `3 erros. Era ${SLOT_NAME[round.slot]}.`);
      return;
    }
    setRight(true);
    setTimeout(() => {
      setRight(false);
      setMissed([]);
      t.current.roundStart = Date.now();
      setN(n + 1);
      setRound(newRound(look, n + 1));
    }, 700);
  };

  const newRecord = done !== null && done.level > 0 && done.level >= best && done.level > (board.mine?.score ?? 0);

  return (
    <section className="rounded-3xl bg-gradient-to-b from-[#7c4dbd] to-[#5b3596] p-4 text-white shadow-lg">
      <div className="flex items-center justify-between text-sm font-semibold">
        <span>🔍 Ache o diferente</span>
        {round ? (
          <span>
            Rodada {n + 1} · {"❤️".repeat(lives)}
            {"🖤".repeat(ODD_LIVES - lives)} · ⏱ {fmtTime(clock.total)}
          </span>
        ) : (
          <span>Recorde: rodada {best}</span>
        )}
      </div>

      {round ? (
        <>
          {/* Tempo da rodada: barra que esvazia (fica vermelha no fim) */}
          <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-white/20">
            <div className={cn("h-full rounded-full transition-[width] duration-100", clock.left < 0.3 ? "bg-[#f87171]" : "bg-gold-500")} style={{ width: `${(right ? 1 : clock.left) * 100}%` }} />
          </div>
          <p className="mt-2 text-center text-sm text-white/85">
            {right ? `Isso! Era ${SLOT_NAME[round.slot]}.` : missed.length ? "Errou! Olhe os detalhes com calma." : `Um destes ${round.cells} Vicks está com uma peça diferente. Qual?`}
          </p>
          <div className={cn("mt-3 grid gap-1.5", round.cols === 3 ? "grid-cols-3" : "grid-cols-4")}>
            {Array.from({ length: round.cells }, (_, i) => (
              <button
                key={`${n}-${i}`}
                type="button"
                onClick={() => tap(i)}
                aria-label={`Vicks ${i + 1}`}
                className={cn(
                  "relative aspect-[4/5] overflow-hidden rounded-xl bg-gradient-to-b from-[#f4ecff] to-white shadow transition",
                  missed.includes(i) && "opacity-40 ring-2 ring-[#f87171]",
                  right && i === round.at && "ring-4 ring-[#34d399]",
                )}
              >
                <Avatar look={i === round.at ? round.odd : round.base} bare className="absolute inset-0.5" />
              </button>
            ))}
          </div>
        </>
      ) : (
        <>
          {done !== null && (
            <p className="vicks-pop mt-3 rounded-xl bg-white/10 p-3 text-center text-sm">
              {done.why} Você chegou à <b>rodada {done.level}</b> em {fmtTime(done.seconds)}. {newRecord ? "🏆 Novo recorde!" : ""}
            </p>
          )}
          <StartButton disabled={disabled} again={done !== null} onClick={start} />
          <p className="mt-2 text-center text-xs text-white/80">
            {reason ??
              "Ache o Vicks com uma peça trocada antes do tempo acabar. A cada acerto aparecem mais Vicks, a diferença fica mais discreta e o tempo encurta. 3 erros e acabou."}
          </p>
          <GameRanking title="Ranking do Ache o diferente" board={board} scoreLabel={(r) => `rodada ${r}`} />
        </>
      )}
    </section>
  );
}
