"use client";

import { useState } from "react";
import { Avatar } from "@/components/avatar";
import { cn } from "@/lib/cn";
import { FULL_OUTFITS, ITEMS, type AvatarLook, type Slot } from "@/lib/gamificacao/catalogo";
import { MEMORY_PAIRS, ODD_ROUNDS, PLAY_ENERGY } from "@/lib/gamificacao/pet";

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

export function MemoryGame({ look, disabled, reason, onFinish }: { look: AvatarLook; disabled: boolean; reason: string | null; onFinish: (moves: number) => void }) {
  const [deck, setDeck] = useState<Card[] | null>(null);
  const [open, setOpen] = useState<number[]>([]);
  const [found, setFound] = useState<Set<number>>(new Set());
  const [moves, setMoves] = useState(0);
  const [done, setDone] = useState<number | null>(null);

  const start = () => {
    setDeck(newDeck(look));
    setOpen([]);
    setFound(new Set());
    setMoves(0);
    setDone(null);
  };

  const flip = (c: Card) => {
    if (!deck || open.length === 2 || open.includes(c.id) || found.has(c.pair)) return;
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
        setDone(m);
        setDeck(null);
        onFinish(m);
      }
    } else {
      setTimeout(() => setOpen([]), 900);
    }
  };

  return (
    <section className="rounded-3xl bg-gradient-to-b from-[#1f3f66] to-[#183653] p-4 text-white shadow-lg">
      <div className="flex items-center justify-between text-sm font-semibold">
        <span>🧠 Jogo da memória</span>
        {deck && (
          <span>
            {found.size}/{MEMORY_PAIRS} pares · {moves} {moves === 1 ? "jogada" : "jogadas"}
          </span>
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
                onClick={() => flip(c)}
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
              🎉 Todos os pares em <b>{done}</b> jogadas! {done <= MEMORY_PAIRS + 2 ? "Memória de elefante!" : "Dá para fazer em menos?"}
            </p>
          )}
          <StartButton disabled={disabled} again={done !== null} onClick={start} />
          <p className="mt-2 text-center text-xs text-white/80">
            {reason ?? `Vire duas cartas e ache o Vicks com a mesma roupa. São ${MEMORY_PAIRS} pares: quanto menos jogadas, mais alegria. A 1ª brincadeira do dia vale 2 Vicoins.`}
          </p>
        </>
      )}
    </section>
  );
}

/* ------------------------------------------------------------------ Ache o diferente */

/** Peça trocada em cada rodada: começa pela roupa (fácil de ver) e termina nos detalhes (sapatos e acessórios). */
const ODD_SLOTS: Slot[] = ["roupa", "cabeca", "calca", "cabeca", "sapatos", "acessorio"];

type Round = { base: AvatarLook; odd: AvatarLook; at: number; slot: Slot };

function newRound(look: AvatarLook, n: number): Round {
  const slot = ODD_SLOTS[n % ODD_SLOTS.length];
  const pick = (s: Slot) => shuffle(pool(look, s, { noFull: true }));
  const eq: AvatarLook["equipped"] = { roupa: pick("roupa")[0], calca: pick("calca")[0], cabeca: pick("cabeca")[0], sapatos: pick("sapatos")[0] };
  if (slot === "acessorio") eq.acessorio = pick("acessorio")[0];
  const other = pick(slot).find((s) => s !== eq[slot])!;
  return { base: dressed(look, eq), odd: dressed(look, { ...eq, [slot]: other }), at: Math.floor(Math.random() * 9), slot };
}

export function OddOneGame({ look, disabled, reason, onFinish }: { look: AvatarLook; disabled: boolean; reason: string | null; onFinish: (hits: number) => void }) {
  const [round, setRound] = useState<Round | null>(null);
  const [n, setN] = useState(0);
  const [hits, setHits] = useState(0);
  const [missed, setMissed] = useState<number[]>([]);
  const [right, setRight] = useState(false);
  const [done, setDone] = useState<number | null>(null);

  const start = () => {
    setN(0);
    setHits(0);
    setMissed([]);
    setRight(false);
    setDone(null);
    setRound(newRound(look, 0));
  };

  const tap = (i: number) => {
    if (!round || right || missed.includes(i)) return;
    if (i !== round.at) return setMissed([...missed, i]);
    const h = hits + (missed.length === 0 ? 1 : 0);
    setHits(h);
    setRight(true);
    setTimeout(() => {
      setRight(false);
      setMissed([]);
      if (n + 1 >= ODD_ROUNDS) {
        setRound(null);
        setDone(h);
        onFinish(h);
      } else {
        setN(n + 1);
        setRound(newRound(look, n + 1));
      }
    }, 1100);
  };

  const label: Record<Slot, string> = { roupa: "a roupa", cabeca: "o chapéu", calca: "a calça", sapatos: "o sapato", acessorio: "o acessório", laco: "o laço", fundo: "o fundo", equipamento: "o equipamento" };

  return (
    <section className="rounded-3xl bg-gradient-to-b from-[#7c4dbd] to-[#5b3596] p-4 text-white shadow-lg">
      <div className="flex items-center justify-between text-sm font-semibold">
        <span>🔍 Ache o diferente</span>
        {round && (
          <span>
            Rodada {n + 1}/{ODD_ROUNDS} · {hits} de primeira
          </span>
        )}
      </div>

      {round ? (
        <>
          <p className="mt-2 text-center text-sm text-white/85">
            {right ? `Isso! Era ${label[round.slot]}.` : missed.length ? "Quase! Olhe com calma os detalhes." : "Um destes Vicks está com uma peça diferente. Qual?"}
          </p>
          <div className="mt-3 grid grid-cols-3 gap-2">
            {Array.from({ length: 9 }, (_, i) => (
              <button
                key={`${n}-${i}`}
                type="button"
                onClick={() => tap(i)}
                aria-label={`Vicks ${i + 1}`}
                className={cn(
                  "relative aspect-[4/5] overflow-hidden rounded-xl bg-gradient-to-b from-[#f4ecff] to-white shadow transition",
                  missed.includes(i) && "opacity-40",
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
              🎉 {done} de {ODD_ROUNDS} de primeira! {done === ODD_ROUNDS ? "Olho de águia!" : "Bora tentar acertar todas?"}
            </p>
          )}
          <StartButton disabled={disabled} again={done !== null} onClick={start} />
          <p className="mt-2 text-center text-xs text-white/80">
            {reason ?? `${ODD_ROUNDS} rodadas, sem pressa: ache o Vicks com uma peça trocada. Cada acerto de primeira deixa o Vicks mais feliz. A 1ª brincadeira do dia vale 2 Vicoins.`}
          </p>
        </>
      )}
    </section>
  );
}
