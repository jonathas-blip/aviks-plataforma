"use client";

import { useState, useTransition } from "react";
import { Check, Dumbbell, Gift, Loader2, Undo2 } from "lucide-react";
import { SPORTS, GREEN_COINS, sportBySlug } from "@/lib/gamificacao/treinos";
import { cn } from "@/lib/cn";
import { checkIn, toggleSport, undoCheckIn, type WorkoutResult } from "./actions";

function Feedback({ result, light = false }: { result: WorkoutResult | null; light?: boolean }) {
  if (!result) return null;
  return (
    <p
      role="status"
      className={cn(
        "mt-3 rounded-xl px-3 py-2 text-sm font-semibold",
        light ? (result.ok ? "bg-[#e9f8ef] text-[#16683a]" : "bg-danger/10 text-danger") : result.ok ? "bg-white/15 text-white" : "bg-danger/90 text-white",
      )}
    >
      {result.message}
    </p>
  );
}

/**
 * Check-in do dia. Com mais de um esporte, a pessoa toca no esporte que treinou;
 * com um só, é um botão grande. Depois do check-in, mostra o selo e a opção de desfazer.
 */
export function CheckInButton({ done, sports, doneSport }: { done: boolean; sports: string[]; doneSport?: string | null }) {
  const [pending, start] = useTransition();
  const [result, setResult] = useState<WorkoutResult | null>(null);
  const run = (fn: () => Promise<WorkoutResult>) => start(async () => setResult(await fn()));
  const list = sports.map((s) => sportBySlug(s)).filter((s) => !!s);

  if (done) {
    const s = sportBySlug(doneSport);
    return (
      <div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="flex min-h-14 flex-1 items-center justify-center gap-2 rounded-2xl bg-white px-4 text-base font-bold text-[#1f8a4c] shadow-lg">
            <Check className="size-6" aria-hidden /> Treino de hoje feito{s ? ` · ${s.emoji} ${s.nome}` : "!"}
          </span>
          <button
            type="button"
            onClick={() => run(undoCheckIn)}
            disabled={pending}
            className="flex min-h-11 items-center gap-1.5 rounded-xl px-3 text-sm text-white/80 hover:bg-white/10 hover:text-white disabled:opacity-60"
          >
            {pending ? <Loader2 className="size-4 animate-spin" aria-hidden /> : <Undo2 className="size-4" aria-hidden />} Desfazer
          </button>
        </div>
        <Feedback result={result} />
      </div>
    );
  }

  if (list.length > 1)
    return (
      <div>
        <p className="mb-2 text-sm font-semibold text-white/90">O que você treinou hoje? (+{GREEN_COINS} Vicoins)</p>
        <div className="flex flex-wrap gap-2">
          {list.map((s) => (
            <button
              key={s.slug}
              type="button"
              disabled={pending}
              onClick={() => run(() => checkIn(s.slug))}
              className="flex min-h-12 items-center gap-2 rounded-2xl bg-white px-4 text-sm font-bold text-[#1f8a4c] shadow transition-transform hover:scale-[1.02] disabled:opacity-70"
            >
              <span aria-hidden className="text-lg">
                {s.emoji}
              </span>
              {s.nome}
            </button>
          ))}
        </div>
        <Feedback result={result} />
      </div>
    );

  return (
    <div>
      <button
        type="button"
        onClick={() => run(() => checkIn(list[0]?.slug))}
        disabled={pending || list.length === 0}
        className="flex min-h-14 w-full items-center justify-center gap-2 rounded-2xl bg-white px-4 text-base font-bold text-[#1f8a4c] shadow-lg transition-transform hover:scale-[1.01] active:scale-[0.99] disabled:opacity-70"
      >
        {pending ? <Loader2 className="size-6 animate-spin" aria-hidden /> : <Dumbbell className="size-6" aria-hidden />}
        Treinei hoje · +{GREEN_COINS} Vicoins
      </button>
      <Feedback result={result} />
    </div>
  );
}

/** Grade de esportes (pode marcar vários). O primeiro esporte marcado dá o kit do Vicks de graça. */
export function SportPicker({ selected, firstTime }: { selected: string[]; firstTime: boolean }) {
  const [pending, start] = useTransition();
  const [picking, setPicking] = useState<string | null>(null);
  const [result, setResult] = useState<WorkoutResult | null>(null);

  return (
    <div>
      {firstTime ? (
        <p className="mb-3 flex items-start gap-2 rounded-xl border border-[#1f8a4c]/30 bg-[#e9f8ef] px-3 py-2.5 text-sm text-[#16683a]">
          <Gift className="mt-0.5 size-4 shrink-0" aria-hidden />
          Marque os esportes que você pratica. O primeiro que você tocar dá de presente a roupinha do Vicks desse esporte.
        </p>
      ) : (
        <p className="mb-3 text-sm text-ink-soft">Toque para marcar ou desmarcar. Você pode praticar quantos esportes quiser.</p>
      )}
      <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
        {SPORTS.map((s) => {
          const active = selected.includes(s.slug);
          return (
            <li key={s.slug}>
              <button
                type="button"
                disabled={pending}
                onClick={() => {
                  setPicking(s.slug);
                  start(async () => setResult(await toggleSport(s.slug)));
                }}
                aria-pressed={active}
                className={cn(
                  "relative flex min-h-16 w-full items-center gap-2.5 rounded-xl border px-3 py-2 text-left text-sm font-semibold transition-colors",
                  active ? "border-[#1f8a4c] bg-[#e9f8ef] text-[#16683a] ring-2 ring-[#1f8a4c]/30" : "border-line bg-surface text-navy-800 hover:border-[#1f8a4c]/50",
                )}
              >
                <span className="text-2xl leading-none" aria-hidden>
                  {pending && picking === s.slug ? <Loader2 className="size-6 animate-spin" /> : s.emoji}
                </span>
                <span className="leading-tight">{s.nome}</span>
                {active && <Check className="absolute top-1.5 right-1.5 size-4 text-[#1f8a4c]" aria-hidden />}
              </button>
            </li>
          );
        })}
      </ul>
      <Feedback result={result} light />
    </div>
  );
}
