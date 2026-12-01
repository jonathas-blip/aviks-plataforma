import { cn } from "@/lib/cn";
import type { GameBoard } from "@/lib/data/pet";

export const fmtTime = (s: number) => (s >= 60 ? `${Math.floor(s / 60)}min${String(s % 60).padStart(2, "0")}s` : `${s}s`);

/** Os 10 melhores de um jogo entre todos os tutores (primeiro nome), com a linha da pessoa destacada. */
/** `byTime`: o tempo é o que vale (Memória); fica em destaque e o placar vai para o lado. */
export function GameRanking({ title, board, scoreLabel, byTime = false }: { title: string; board: GameBoard; scoreLabel: (score: number) => string; byTime?: boolean }) {
  const medal = ["🥇", "🥈", "🥉"];
  return (
    <div className="mt-3 rounded-2xl bg-white/85 p-3">
      <p className="text-center text-sm font-black text-navy-900">🏆 {title}</p>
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
              <span className="text-xs text-navy-900/70">{byTime ? scoreLabel(r.score) : `⏱ ${fmtTime(r.seconds)}`}</span>
              <span className="w-20 text-right font-bold text-navy-900">{byTime ? `⏱ ${fmtTime(r.seconds)}` : scoreLabel(r.score)}</span>
            </li>
          ))}
        </ol>
      )}
      <p className="mt-2 text-center text-[11px] text-navy-900/70">Chame os amigos para o Aviks e desafie o seu recorde!</p>
    </div>
  );
}
